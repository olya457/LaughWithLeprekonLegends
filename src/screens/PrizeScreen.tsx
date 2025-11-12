import React, { useMemo, useRef, useState, useEffect } from 'react';
import { View, Text, StyleSheet, ImageBackground, Image, Pressable, Share, Animated, Easing } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { unlockWallpaper, type WallpaperId, WALLS } from './CollectionNoDataScreen';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const GOLD = '#FFFF6A';
const CARD_BG = '#2b6c34ff';
const CARD_INNER = '#045409ff';

type Phase = 'grid' | 'empty' | 'prize';

const ATTEMPTS_KEY = 'prize_attempts';
const STORAGE_KEY = 'unlockedWallpapers';

const pickPrize = (already: WallpaperId[]): { kind: 'empty' } | { kind: 'wall', id: WallpaperId } => {
  const ids: WallpaperId[] = ['chest', 'laugh', 'rainbow', 'hat'];
  const pool = ids.filter(i => !already.includes(i));
  if (pool.length === 0) return Math.random() < 0.5 ? { kind: 'empty' } : { kind: 'wall', id: ids[Math.floor(Math.random()*ids.length)] as WallpaperId };
  return Math.random() < 0.5 ? { kind: 'empty' } : { kind: 'wall', id: pool[Math.floor(Math.random()*pool.length)] as WallpaperId };
};

export default function PrizeScreen() {
  const nav = useNavigation<Nav>();

  const bg = require('../assets/background.png');
  const logo = require('../assets/logo.png');
  const backImg = require('../assets/back.png');
  const infoPic = require('../assets/lepre_duo_gold.png');
  const chestClosed = require('../assets/chest_closed.png');
  const chestOpenBig = require('../assets/chest_open_gold_big.png');

  const [phase, setPhase] = useState<Phase>('grid');
  const [selected, setSelected] = useState<number | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState<number>(2);
  const [prizeId, setPrizeId] = useState<WallpaperId | null>(null);

  const a = useRef(new Animated.Value(0)).current;
  const ty = a.interpolate({ inputRange: [0, 1], outputRange: [20, 0] });
  useEffect(() => { 
    Animated.timing(a, { 
      toValue: 1, 
      duration: 600, 
      easing: Easing.out(Easing.cubic), 
      useNativeDriver: true 
    }).start(); 
  }, [a]);

  const loadAttempts = async () => {
    const raw = await AsyncStorage.getItem(ATTEMPTS_KEY);
    if (!raw) {
      const now = Date.now();
      await AsyncStorage.setItem(ATTEMPTS_KEY, JSON.stringify({ ts: now, left: 2 }));
      setAttemptsLeft(2);
      return;
    }
    try {
      const obj = JSON.parse(raw) as { ts: number; left: number };
      const passed = Date.now() - obj.ts;
      if (passed >= 24 * 60 * 60 * 1000) {
        const now = Date.now();
        await AsyncStorage.setItem(ATTEMPTS_KEY, JSON.stringify({ ts: now, left: 2 }));
        setAttemptsLeft(2);
      } else {
        setAttemptsLeft(obj.left);
      }
    } catch {
      const now = Date.now();
      await AsyncStorage.setItem(ATTEMPTS_KEY, JSON.stringify({ ts: now, left: 2 }));
      setAttemptsLeft(2);
    }
  };

  const decAttempt = async () => {
    const raw = await AsyncStorage.getItem(ATTEMPTS_KEY);
    let ts = Date.now(); let left = attemptsLeft;
    if (raw) {
      try { const obj = JSON.parse(raw) as { ts: number; left: number }; ts = obj.ts; left = Math.max(0, obj.left - 1); }
      catch { left = Math.max(0, attemptsLeft - 1); }
    } else left = Math.max(0, attemptsLeft - 1);
    await AsyncStorage.setItem(ATTEMPTS_KEY, JSON.stringify({ ts, left }));
    setAttemptsLeft(left);
  };

  useEffect(() => { loadAttempts(); }, []);

  const onOpen = async () => {
    if (attemptsLeft <= 0 || selected === null) return;
    await decAttempt();
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const owned: WallpaperId[] = raw ? JSON.parse(raw) : [];
    const p = pickPrize(owned);
    if (p.kind === 'empty') {
      setPrizeId(null);
      setPhase('empty');
    } else {
      setPrizeId(p.id);
      await unlockWallpaper(p.id);
      setPhase('prize');
    }
  };

  const onShare = async () => {
    if (!prizeId) return;
    await Share.share({ message: `I unlocked: ${WALLS[prizeId].title}` });
  };

  const infoText = useMemo(() => 'You have two attempts, choose two chests and test your luck.', []);

  return (
    <ImageBackground source={bg} style={s.bg} resizeMode="cover">
      <View style={s.safe}>
        <View style={s.headerRow}>
          <Pressable onPress={() => nav.goBack()} hitSlop={8}><Image source={backImg} style={s.backImg} /></Pressable>
          <View style={s.headerCenter}><View style={s.pill}><Text style={s.pillText}>Prize</Text></View></View>
          <Image source={logo} style={s.smallLogo} />
        </View>

        <Animated.View style={{ opacity: a, transform: [{ translateY: ty }] }}>
          {phase === 'grid' && (
            <>
              <View style={s.infoCard}>
                <Image source={infoPic} style={s.infoImg} resizeMode="contain" />
                <Text style={s.infoText}>{infoText}</Text>
              </View>

              <View style={s.grid}>
                {[0,1,2,3,4,5].map(i => (
                  <Pressable key={i} style={[s.chestCell, selected === i && s.chestCellSel]} onPress={() => setSelected(i)}>
                    <Image source={chestClosed} style={s.chestImg} resizeMode="contain" />
                  </Pressable>
                ))}
              </View>

              <Pressable
                disabled={selected === null || attemptsLeft <= 0}
                style={[s.primary, (selected === null || attemptsLeft <= 0) && { opacity: 0.5 }]}
                onPress={onOpen}
              >
                <Text style={s.primaryText}>Open</Text>
              </Pressable>
            </>
          )}

          {phase === 'empty' && (
            <>
              <View style={s.infoCardDark}>
                <Image source={infoPic} style={s.infoImgSmall} resizeMode="contain" />
                <Text style={s.infoTextDark}>It’s empty here...</Text>
              </View>
              <View style={s.bigChestWrap}>
                <Image source={chestOpenBig} style={s.bigChest} resizeMode="contain" />
              </View>
              <Pressable style={s.secondary} onPress={() => { setSelected(null); setPhase('grid'); }}>
                <Text style={s.secondaryText}>Back</Text>
              </Pressable>
            </>
          )}

          {phase === 'prize' && prizeId && (
            <>
              <View style={s.previewWrap}>
                <Image source={WALLS[prizeId].image} style={s.preview} resizeMode="cover" />
              </View>
              <View style={s.row}>
         
                <Pressable style={[s.secondary, s.flexButton, s.smallHPad, { marginRight: 8 }]} onPress={() => { setSelected(null); setPhase('grid'); }}>
                  <Text style={s.secondaryText}>Back</Text>
                </Pressable>
            
                <Pressable style={[s.primary, s.flexButton, s.smallHPad, { marginLeft: 8, marginTop: 0 }]} onPress={onShare}>
                  <Text style={s.primaryText}>Share</Text>
                </Pressable>
              </View>
            </>
          )}
        </Animated.View>

        <View style={s.footerHint}><Text style={s.hintText}>Attempts left today: {attemptsLeft}</Text></View>
      </View>
    </ImageBackground>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 16, paddingTop: 50 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  backImg: { width: 44, height: 44 },
  headerCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pill: { minWidth: 160, height: 44, paddingHorizontal: 16, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.18)', borderWidth: 2, borderColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  pillText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  smallLogo: { width: 44, height: 44, borderRadius: 10, borderWidth: 2, borderColor: GOLD },

  infoCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: CARD_INNER, borderWidth: 2, borderColor: GOLD, borderRadius: 16, padding: 12, marginBottom: 12 },
  infoImg: { width: 90, height: 70, marginRight: 10 },
  infoText: { color: '#fff', fontWeight: '800', flex: 1, lineHeight: 16, fontSize: 12 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  chestCell: { width: '48%', aspectRatio: 1, borderRadius: 16, backgroundColor: CARD_BG, borderWidth: 3, borderColor: GOLD, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  chestCellSel: { borderColor: '#ffffff' },
  chestImg: { width: '70%', height: '70%' },

  primary: { alignSelf: 'center', marginTop: -58, backgroundColor: GOLD, paddingHorizontal: 28, paddingVertical: 12, borderRadius: 16, minWidth: 160, alignItems: 'center' },
  primaryText: { color: '#2E2E2E', fontWeight: '900', fontSize: 16 },

  infoCardDark: { flexDirection: 'row', alignItems: 'center', backgroundColor: CARD_INNER, borderWidth: 2, borderColor: GOLD, borderRadius: 16, padding: 12, marginBottom: 16 },
  infoImgSmall: { width: 70, height: 54, marginRight: 10 },
  infoTextDark: { color: '#fff', fontWeight: '800', flex: 1, fontSize: 14 },

  bigChestWrap: { alignItems: 'center', marginTop: 6, marginBottom: 10 },
  bigChest: { width: 260, height: 200 },

  secondary: { alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.15)', borderWidth: 2, borderColor: GOLD, paddingHorizontal: 28, paddingVertical: 12, borderRadius: 16, minWidth: 160, alignItems: 'center', marginTop: 8 },
  secondaryText: { color: '#fff', fontWeight: '900', fontSize: 16 },

  previewWrap: { alignSelf: 'center', width: 280, height: 280, backgroundColor: CARD_INNER, borderRadius: 20, borderWidth: 2, borderColor: GOLD, overflow: 'hidden', marginBottom: 12 },
  preview: { width: '100%', height: '100%' },

  row: { flexDirection: 'row' },

  flexButton: { flex: 1, alignSelf: 'stretch', minWidth: 0, marginTop: 0 },
  smallHPad: { paddingHorizontal: 16 }, 

  footerHint: { alignItems: 'center', marginTop: 8 },
  hintText: { color: '#fff', opacity: 0.9, fontWeight: '800' },
});