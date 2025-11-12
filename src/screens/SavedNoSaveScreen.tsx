import React, { useCallback, useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  FlatList,
  Pressable,
  Share,
  Animated,
  Easing,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

type SavedItem = { id: string; text: string; author: 'Finny' | 'Seamus' | 'Laughy'; ts: number };

const GOLD = '#FFFF6A';
const CARD_BG = '#a72020ff';
const CARD_INNER = '#6a0e0eff';

export default function SavedNoSaveScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [items, setItems] = useState<SavedItem[]>([]);
  const a = useRef(new Animated.Value(0)).current;
  const ty = a.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });

  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [a]);

  const bg = require('../assets/background.png');
  const logo = require('../assets/logo.png');
  const finny = require('../assets/lepre_finni.png');
  const seamus = require('../assets/lepre_seamus.png');
  const laughy = require('../assets/lepre_laugh.png');

  const pickAvatar = (v: SavedItem['author']) => (v === 'Finny' ? finny : v === 'Seamus' ? seamus : laughy);

  const load = useCallback(async () => {
    const raw = await AsyncStorage.getItem('savedJokes');
    setItems(raw ? JSON.parse(raw) : []);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const remove = async (item: SavedItem) => {
    const next = items.filter(x => !(x.id === item.id && x.text === item.text));
    setItems(next);
    await AsyncStorage.setItem('savedJokes', JSON.stringify(next));
  };

  const renderItem = ({ item }: { item: SavedItem }) => {
    const d = new Date(item.ts);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return (
      <View style={s.cardOuter}>
        <View style={s.cardTopRow}>
          <Text style={s.date}>{`${dd}.${mm}.${yyyy}`}</Text>
        </View>
        <View style={s.cardContent}>
          <View style={s.avatarWrap}>
            <Image source={pickAvatar(item.author)} style={s.avatar} resizeMode="contain" />
          </View>
          <View style={s.jokeBox}>
            <Text style={s.jokeText}>{item.text}</Text>
            <View style={s.actions}>
              <Pressable style={s.shareBtn} onPress={() => Share.share({ message: item.text })}>
                <Text style={s.shareText}>Share</Text>
              </Pressable>
              <Pressable style={s.trashBtn} onPress={() => remove(item)}>
                <Text style={s.trashIcon}>🗑️</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ImageBackground source={bg} style={s.bg} resizeMode="cover">
      <SafeAreaView style={s.safe}>
        <View style={s.headerRow}>
          <Image source={logo} style={s.smallLogo} resizeMode="contain" />
          <View style={s.headerCenter}>
            <View style={s.pill}>
              <Text style={s.pillText}>Saved</Text>
            </View>
          </View>
          <Pressable style={s.giftBtn} onPress={() => nav.navigate('Prize', { from: 'Other' })}>
            <Text style={s.giftIcon}>🎁</Text>
          </Pressable>
        </View>

        <Animated.View style={{ flex: 1, opacity: a, transform: [{ translateY: ty }] }}>
          {items.length === 0 ? (
            <View style={s.emptyWrap}>
              <Text style={s.emptyText}>You have no saved jokes yet.</Text>
            </View>
          ) : (
            <FlatList
              data={items}
              keyExtractor={(i, k) => i.id + ':' + k}
              renderItem={renderItem}
              contentContainerStyle={s.listPad}
              showsVerticalScrollIndicator={false}
            />
          )}
        </Animated.View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 16, paddingTop: 46 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  smallLogo: { width: 44, height: 44, borderRadius: 10, borderWidth: 2, borderColor: GOLD },
  headerCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pill: {
    minWidth: 160,
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderWidth: 2,
    borderColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  giftBtn: {
    width: 44,
    height: 44,
    marginLeft: 8,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  giftIcon: { fontSize: 20 },

  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  listPad: { paddingBottom: 24 },

  cardOuter: {
    backgroundColor: CARD_BG,
    borderColor: GOLD,
    borderWidth: 3,
    borderRadius: 18,
    padding: 10,
    marginBottom: 12,
  },
  cardTopRow: {
    alignItems: 'flex-start',
    paddingHorizontal: 8,
    paddingTop: 2,
    paddingBottom: 6,
  },
  date: { color: '#fff', opacity: 0.9, fontSize: 12, fontWeight: '700' },

  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CARD_INNER,
    borderRadius: 14,
    paddingRight: 8,
    overflow: 'visible',
  },

  avatarWrap: {
    width: 110,
    height: 110,
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: -6,
    marginLeft: 2,
  },
  avatar: { width: 110, height: 110 },

  jokeBox: { flex: 1, paddingVertical: 12, paddingLeft: 10, paddingRight: 6 },
  jokeText: { color: '#fff', fontWeight: '800', lineHeight: 18 },

  actions: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  shareBtn: {
    backgroundColor: GOLD,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
  },
  shareText: { color: '#2E2E2E', fontWeight: '800' },
  trashBtn: {
    marginLeft: 10,
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  trashIcon: { fontSize: 18, color: GOLD },
});
