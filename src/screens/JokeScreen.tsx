import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  SafeAreaView,
  Pressable,
  TextInput,
  Share,
  Animated,
  Easing,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const GOLD = '#FFFF6A';
const CARD_BG = '#a72020ff';
const CARD_INNER = '#6a0e0eff';

type Phase = 'start' | 'write' | 'loading' | 'result_funny' | 'result_flat';

export default function JokeScreen() {
  const nav = useNavigation<Nav>();

  const bg = require('../assets/background.png');
  const logo = require('../assets/logo.png');
  const duoGold = require('../assets/lepre_duo_gold.png');
  const laugh1 = require('../assets/lepre_duo_laugh.png');
  const laugh2 = require('../assets/joke_laugh_2.png');

  const [phase, setPhase] = useState<Phase>('start');
  const [text, setText] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      setPhase('start');
      setText('');
      return undefined;
    }, [])
  );

  const a = useRef(new Animated.Value(0)).current;
  const ty = a.interpolate({ inputRange: [0, 1], outputRange: [20, 0] });
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [a]);

  const portrait = useMemo(() => {
    if (phase === 'result_funny') return Math.random() < 0.5 ? laugh1 : laugh2;
    return duoGold;
  }, [phase]);

  const rate = () => {
    setPhase('loading');
    setTimeout(() => {
      const funny = Math.random() < 0.6;
      setPhase(funny ? 'result_funny' : 'result_flat');
    }, 1100);
  };

  const onShare = async () => {
    await Share.share({ message: text.trim().length ? text : 'My joke!' });
  };

  return (
    <ImageBackground source={bg} style={s.bg} resizeMode="cover">
      <SafeAreaView style={s.safe}>
        <View style={s.headerRow}>
          <Image source={logo} style={s.smallLogo} resizeMode="contain" />
          <View style={s.headerCenter}>
            <View style={s.pill}>
              <Text style={s.pillText}>Joke</Text>
            </View>
          </View>
          <Pressable style={s.giftBtn} onPress={() => nav.navigate('Prize', { from: 'Joke' })}>
            <Text style={s.giftIcon}>🎁</Text>
          </Pressable>
        </View>

        <Animated.View style={[s.content, { opacity: a, transform: [{ translateY: ty }] }]}>
          <View style={s.portraitBox}>
            <Image source={portrait} style={s.portrait} resizeMode="contain" />
          </View>

          {phase === 'start' && (
            <View style={s.cardOuter}>
              <Text style={s.cardTitle}>Write a joke</Text>
              <View style={s.introBox}>
                <Text style={s.introText}>
                  Write your joke and we will appreciate it, just try your best, it’s hard to make us laugh.
                </Text>
              </View>
              <Pressable style={[s.primary, s.mt24]} onPress={() => setPhase('write')}>
                <Text style={s.primaryText}>Start</Text>
              </Pressable>
            </View>
          )}

          {phase === 'write' && (
            <View style={s.cardOuter}>
              <Text style={s.cardTitle}>Write a joke</Text>
              <View style={s.editor}>
                <TextInput
                  style={s.input}
                  placeholder="Type your joke..."
                  placeholderTextColor="#d6ffc7"
                  multiline
                  value={text}
                  onChangeText={setText}
                />
              </View>
              <Pressable style={[s.primary, s.mt24]} onPress={rate}>
                <Text style={s.primaryText}>Rate</Text>
              </Pressable>
            </View>
          )}

          {phase === 'loading' && (
            <View style={s.cardOuter}>
              <Text style={s.cardTitle}>Write a joke</Text>
              <View style={s.loaderBox}>
                <Text style={s.loaderDots}>⋯</Text>
              </View>
            </View>
          )}

          {phase === 'result_funny' && (
            <View style={s.cardOuter}>
              <Text style={s.cardTitle}>Write a joke</Text>
              <View style={s.resultWrap}>
                <Text style={s.resultGood}>HA HA HA. This is very funny joke. We loved it!</Text>
              </View>
              <View style={s.row}>
                <Pressable style={[s.primary, { flex: 1, marginRight: 8 }]} onPress={onShare}>
                  <Text style={s.primaryText}>Share</Text>
                </Pressable>
                <Pressable style={[s.secondary, { flex: 1, marginLeft: 8 }]} onPress={() => setPhase('write')}>
                  <Text style={s.secondaryText}>Back</Text>
                </Pressable>
              </View>
            </View>
          )}

          {phase === 'result_flat' && (
            <View style={s.cardOuter}>
              <Text style={s.cardTitle}>Write a joke</Text>
              <View style={s.resultWrap}>
                <Text style={s.resultFlat}>Hmm… It could have been better. Try harder next time.</Text>
              </View>
              <View style={s.row}>
                <Pressable style={[s.primary, { flex: 1, marginRight: 8 }]} onPress={onShare}>
                  <Text style={s.primaryText}>Share</Text>
                </Pressable>
                <Pressable style={[s.secondary, { flex: 1, marginLeft: 8 }]} onPress={() => setPhase('write')}>
                  <Text style={s.secondaryText}>Back</Text>
                </Pressable>
              </View>
            </View>
          )}
        </Animated.View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 16, paddingTop: 50 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  smallLogo: { width: 44, height: 44, borderRadius: 10, borderWidth: 2, borderColor: GOLD },
  headerCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pill: {
    minWidth: 140,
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
  content: { marginTop: 30 },
  portraitBox: { alignItems: 'center', marginBottom: -8 },
  portrait: { width: 240, height: 260 },
  cardOuter: {
    alignSelf: 'center',
    width: 340,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: GOLD,
    backgroundColor: CARD_BG,
    paddingTop: 10,
    paddingBottom: 12,
    paddingHorizontal: 14,
  },
  cardTitle: {
    textAlign: 'center',
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  introBox: {
    marginTop: 10,
    borderRadius: 14,
    backgroundColor: CARD_INNER,
    borderWidth: 2,
    borderColor: GOLD,
    padding: 14,
  },
  introText: { color: '#ffffff', fontWeight: '800', textAlign: 'center' },
  editor: {
    marginTop: 10,
    borderRadius: 14,
    backgroundColor: CARD_INNER,
    borderWidth: 2,
    borderColor: GOLD,
    padding: 8,
    height: 180,
  },
  input: { color: '#fff', fontWeight: '800', flex: 1, textAlignVertical: 'top' },
  loaderBox: {
    marginTop: 16,
    height: 120,
    borderRadius: 14,
    backgroundColor: CARD_INNER,
    borderWidth: 2,
    borderColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderDots: { color: GOLD, fontSize: 42, fontWeight: '800' },
  resultWrap: {
    marginTop: 12,
    borderRadius: 14,
    backgroundColor: CARD_INNER,
    borderWidth: 2,
    borderColor: GOLD,
    padding: 14,
  },
  resultGood: { color: '#ffffff', fontWeight: '800', textAlign: 'center' },
  resultFlat: { color: '#ffffff', opacity: 0.95, fontWeight: '800', textAlign: 'center' },
  row: { flexDirection: 'row', marginTop: 12 },
  primary: {
    backgroundColor: GOLD,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  primaryText: { color: '#2E2E2E', fontWeight: '800', fontSize: 16 },
  secondary: {
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderWidth: 2,
    borderColor: GOLD,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  mt24: { marginTop: 24 },
});
