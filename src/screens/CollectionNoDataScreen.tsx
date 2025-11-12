import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ImageBackground, Image, FlatList, Pressable,
  Animated, Easing, SafeAreaView, Share, PermissionsAndroid, Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';

const GOLD = '#FFFF6A';
const CARD_BG = '#a72020ff';
const CARD_INNER = '#6a0e0eff';

export type WallpaperId = 'chest' | 'laugh' | 'rainbow' | 'hat';

export const WALLS: Record<WallpaperId, { title: string; image: any }> = {
  chest:   { title: 'Golden Chest',        image: require('../assets/wp_chest.png') },
  laugh:   { title: 'Leprechaun Laughter', image: require('../assets/wp_laugh.png') },
  rainbow: { title: 'Rainbow Path',        image: require('../assets/wp_rainbow.png') },
  hat:     { title: 'Green Hat Root',      image: require('../assets/wp_hat.png') },
};

const STORAGE_KEY = 'unlockedWallpapers';

export async function unlockWallpaper(id: WallpaperId) {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const arr: WallpaperId[] = raw ? JSON.parse(raw) : [];
    if (!arr.includes(id)) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([id, ...arr]));
    }
  } catch {}
}

export default function CollectionNoDataScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [ids, setIds] = useState<WallpaperId[]>([]);
  const a = useRef(new Animated.Value(0)).current;
  const ty = a.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });

  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [a]);

  const load = useCallback(async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    setIds(raw ? JSON.parse(raw) : []);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const data = useMemo(() => ids.map(i => ({ id: i, ...WALLS[i] })), [ids]);

  const bg = require('../assets/background.png');
  const logo = require('../assets/logo.png');
  const icDownload = require('../assets/ic_download.png'); 
  const icShare    = require('../assets/ic_share.png');   

  const askAndroidPerm = async () => {
    if (Platform.OS !== 'android') return true;
    const sdk = Platform.constants?.Release ? parseInt(String(Platform.constants.Release), 10) : 33;
    const perm = sdk >= 13 ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
                           : PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE;
    const res = await PermissionsAndroid.request(perm);
    return res === PermissionsAndroid.RESULTS.GRANTED;
  };

  const resolveUri = (img: any) => {
    const src = Image.resolveAssetSource(img);
    return src?.uri ?? '';
  };

  const saveToGallery = async (img: any, title: string) => {
    const ok = await askAndroidPerm();
    if (!ok) return;
    const uri = resolveUri(img);
    if (!uri) return;
    await CameraRoll.save(uri, { type: 'photo' });
  };

  const shareImage = async (img: any, title: string) => {
    const uri = resolveUri(img);
    await Share.share({ message: title, url: uri });
  };

  const renderItem = ({ item }: { item: { id: WallpaperId; title: string; image: any } }) => (
    <View style={s.card}>
      <View style={s.thumbWrap}>
        <Image source={item.image} style={s.thumb} resizeMode="cover" />
        <View style={s.fabRow}>
          <Pressable style={s.fab} onPress={() => saveToGallery(item.image, item.title)}>
            <Image source={icDownload} style={s.fabIcon} />
            <Text style={s.fabLabel}>Save</Text>
          </Pressable>
          <Pressable style={s.fab} onPress={() => shareImage(item.image, item.title)}>
            <Image source={icShare} style={s.fabIcon} />
            <Text style={s.fabLabel}>Share</Text>
          </Pressable>
        </View>
      </View>
      <Text style={s.title} numberOfLines={1}>{item.title}</Text>
    </View>
  );

  return (
    <ImageBackground source={bg} style={s.bg} resizeMode="cover">
      <SafeAreaView style={s.safe}>
        <View style={s.headerRow}>
          <Image source={logo} style={s.smallLogo} resizeMode="contain" />
          <View style={s.headerCenter}>
            <View style={s.pill}><Text style={s.pillText}>Collection</Text></View>
          </View>
          <Pressable style={s.giftBtn} onPress={() => nav.navigate('Prize', { from: 'Other' })}>
            <Text style={s.giftIcon}>🎁</Text>
          </Pressable>
        </View>

        <Animated.View style={{ flex: 1, opacity: a, transform: [{ translateY: ty }], marginTop: 20 }}>
          {data.length === 0 ? (
            <View style={s.empty}>
              <Text style={s.emptyText}>You haven't won any prizes yet.</Text>
            </View>
          ) : (
            <FlatList
              data={data}
              keyExtractor={(i) => i.id}
              renderItem={renderItem}
              numColumns={1}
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
    minWidth: 160, height: 44, paddingHorizontal: 16,
    borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.18)',
    borderWidth: 2, borderColor: GOLD, alignItems: 'center', justifyContent: 'center',
  },
  pillText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  giftBtn: {
    width: 44, height: 44, marginLeft: 8, borderRadius: 12, borderWidth: 2, borderColor: GOLD,
    alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.12)',
  },
  giftIcon: { fontSize: 20 },

  listPad: { paddingBottom: 24 },

  card: {
    backgroundColor: CARD_BG, borderWidth: 3, borderColor: GOLD, borderRadius: 18, padding: 10,
    marginBottom: 14,
  },
  thumbWrap: {
    position: 'relative',
    backgroundColor: CARD_INNER, borderRadius: 14, borderWidth: 2, borderColor: GOLD, overflow: 'hidden',
  },
  thumb: { width: '100%', height: 260 },

  fabRow: {
    position: 'absolute', bottom: 10, right: 10, flexDirection: 'row', gap: 10,
    alignItems: 'center',
  },
  fab: { alignItems: 'center' },
  fabIcon: { width: 36, height: 36 },
  fabLabel: { color: '#fff', fontWeight: '800', marginTop: 2, fontSize: 12, textShadowColor: 'rgba(0,0,0,0.45)', textShadowRadius: 3 },

  title: { color: '#fff', fontWeight: '800', fontSize: 14, marginTop: 10, textAlign: 'center' },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: {
    color: '#fff', fontSize: 18, fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4,
  },
});
