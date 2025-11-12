import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  SafeAreaView,
  Pressable,
  Share,
  Alert,
  Animated,
  Easing,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

const GOLD = '#FFFF6A';
const CARD_BG = '#6a0e0eff';

type Lepre = 'Finny' | 'Seamus';
type Mode = 'profile' | 'joke';

const PROFILE_TEXT: Record<Lepre, string> = {
  Finny:
    `Finny tells warm, funny, and good-natured jokes that will make you smile even on a gloomy day. His humor is light, without sarcasm, with real-life situations, playful comparisons, and little lessons in happiness.`,
  Seamus:
    `Seamus is a master of sarcastic and sharp jokes. He juggles words like coins and loves to poke fun. His humor is a little deeper, sometimes with a double meaning, perfect for those who enjoy clever jokes.`,
};

const JOKES: Record<Lepre, string[]> = {
  Finny: [
    "I don’t look for gold — it finds me when I smile!",
    "If life gives you lemons — make a green smoothie out of it!",
    "Luck favors those who laugh, even when there is no reason.",
    "I’m not fat — my happiness just takes up a lot of space.",
    "The best way to catch a rainbow is to embrace the day.",
    "If you can’t find gold, look for friends — they shine brighter.",
    "I always have a good day, even when they are still sleeping.",
    "My magic power? Laughter that doesn’t need batteries.",
    "If you’re sad — just imagine a leprechaun stumbling over his own pot of gold.",
    "Happiness is when your hat doesn’t fall off from laughing.",
    "I don't hide treasures — I hide a good mood in my heart.",
    "A rainbow is a Wi-Fi between a dream and a smile.",
    "If you don't know what to say — just laugh, I'll support you!",
    "My gold coins are made of laughter and warmth.",
    "Leprechauns don't age — we just mature for funnier jokes.",
    "Someone is looking for luck, and I'm just looking for good company.",
    "The best decoration is a smile, even without gold.",
    "Luck is when you have two shoes of the same color.",
    "Laughter is the most valuable currency in my pot.",
    "A day without a joke is like a pot without gold.",
  ],
  Seamus: [
    "I wasn't late — I just showed up when it got interesting.",
    "They say money isn’t the most important thing, but show me someone who laughs without it.",
    "If someone says they don't like sarcasm, they just didn't understand mine.",
    "I'm not greedy, I just save on nonsense… like trust.",
    "My luck works when someone else stumbles.",
    "Leprechauns don't fight — we train in verbal battles.",
    "I'm not a philosopher, I just think out loud and funny.",
    "If it seems that everything is bad — just change your hat and look.",
    "I'm not sure that gold makes you happy, but I would check.",
    "The best secret to happiness is not to share gold.",
    "If you think I'm lucky — you just didn't see how many coins I threw.",
    "My jokes are so sharp that even sabers beg for mercy.",
    "I don't teach life — I just remind you that it is funny.",
    "Luck is when your plan A looks like a joke, but it works.",
    "Not all leprechauns are good… some are just too realistic.",
    "I’m not cunning, I just think two hard laughs ahead.",
    "The early riser takes my gold.",
    "If the world laughs at you, join in, because this show is long.",
    "My gold isn’t in a pot — it’s in my jokes.",
    "A joke is like a coin: it shines until it lands in the wrong place.",
  ],
};

export default function HomeScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [picked, setPicked] = useState<Lepre>('Finny');
  const [mode, setMode] = useState<Mode>('profile');
  const [idx, setIdx] = useState(0);
  const [favActive, setFavActive] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      setPicked('Finny');
      setMode('profile');
      setIdx(0);
      setFavActive(false);
    }, [])
  );

  const a = useRef(new Animated.Value(0)).current;
  const ty = a.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [a]);

  const currentJokes = JOKES[picked];
  const current = currentJokes[idx % currentJokes.length];

  const bg = require('../assets/background.png');
  const logo = require('../assets/logo.png');
  const finny = require('../assets/lepre_finni.png');
  const seamus = require('../assets/lepre_seamus.png');

  const prevIcon = require('../assets/prev.png');
  const nextIcon = require('../assets/next.png');
  const favIcon = require('../assets/favorite.png');
  const favFill = require('../assets/favorite_fill.png');

  const title = useMemo(() => (picked === 'Finny' ? 'Finny Goldsmile' : 'Seamus Trickmind'), [picked]);
  const portrait = picked === 'Finny' ? finny : seamus;

  const choose = (who: Lepre) => {
    setPicked(who);
    setMode('profile');
    setIdx(0);
    setFavActive(false);
  };

  const startJokes = () => {
    setMode('joke');
    setIdx(0);
    setFavActive(false);
  };

  const onPrev = () => {
    const n = (idx - 1 + currentJokes.length) % currentJokes.length;
    setIdx(n);
    setFavActive(false);
  };

  const onNext = () => {
    const n = (idx + 1) % currentJokes.length;
    setIdx(n);
    setFavActive(false);
  };

  const onShare = async () => {
    await Share.share({ message: current });
  };

  const onToggleFav = async () => {
    const item = { id: `${picked}-${idx}`, text: current, author: picked, ts: Date.now() };
    try {
      const raw = await AsyncStorage.getItem('savedJokes');
      const arr: typeof item[] = raw ? JSON.parse(raw) : [];
      const exists = arr.some((x) => x.id === item.id && x.text === item.text);
      let next = arr;
      if (!exists) {
        next = [item, ...arr];
        setFavActive(true);
      } else {
        next = arr.filter((x) => !(x.id === item.id && x.text === item.text));
        setFavActive(false);
      }
      await AsyncStorage.setItem('savedJokes', JSON.stringify(next));
      Alert.alert(!exists ? 'Saved' : 'Removed', !exists ? 'Joke added to Saved.' : 'Joke removed from Saved.');
    } catch {
      Alert.alert('Error', 'Could not update favorites.');
    }
  };

  return (
    <ImageBackground source={bg} style={s.bg} resizeMode="cover">
      <SafeAreaView style={[s.safe, { paddingTop: 50 }]}>
        <View style={s.headerRow}>
          <Image source={logo} style={s.smallLogo} />
          <View style={s.headerCenter}>
            <View style={s.homePill}>
              <Text style={s.homePillText}>Home</Text>
            </View>
          </View>
          <Pressable style={s.giftBtn} onPress={() => nav.navigate('Prize', { from: 'Joke' })}>
            <Text style={s.giftIcon}>🎁</Text>
          </Pressable>
        </View>

        <Animated.View style={{ opacity: a, transform: [{ translateY: ty }] }}>
          <View style={s.portraitBox}>
            <Image source={portrait} style={s.portrait} resizeMode="contain" />
          </View>

          {mode === 'profile' ? (
            <View style={s.card}>
              <Text style={s.cardTitle} numberOfLines={1}>{title}</Text>
              <View style={s.profileTextWrap}>
                <Text style={s.profileText}>{PROFILE_TEXT[picked]}</Text>
              </View>
              <View style={s.profileButtons}>
                <Pressable style={s.chooseBtn} onPress={startJokes}>
                  <Text style={s.chooseText}>Choose</Text>
                </Pressable>
                <View style={{ flex: 1 }} />
                <Pressable style={s.roundBtn} onPress={() => choose('Finny')}>
                  <Image source={prevIcon} style={s.icon} />
                </Pressable>
                <Pressable style={s.roundBtn} onPress={() => choose('Seamus')}>
                  <Image source={nextIcon} style={s.icon} />
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={s.card}>
              <Text style={s.cardTitle} numberOfLines={1}>{title}</Text>
              <View style={s.cardCenter}>
                <Text style={s.cardText}>{current}</Text>
              </View>
              <View style={s.jokeButtons}>
                <Pressable style={s.roundBtn} onPress={onPrev}>
                  <Image source={prevIcon} style={s.icon} />
                </Pressable>
                <Pressable style={[s.primaryBtn, { flex: 1 }]} onPress={onShare}>
                  <Text style={s.primaryText}>Share</Text>
                </Pressable>
                <Pressable style={s.roundBtn} onPress={onToggleFav}>
                  <Image source={favActive ? favFill : favIcon} style={s.icon} />
                </Pressable>
                <Pressable style={s.roundBtn} onPress={onNext}>
                  <Image source={nextIcon} style={s.icon} />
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
  homePill: {
    minWidth: 140, height: 44, paddingHorizontal: 16,
    borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.18)',
    borderWidth: 2, borderColor: GOLD, alignItems: 'center', justifyContent: 'center',
  },
  homePillText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  giftBtn: {
    width: 44, height: 44, marginLeft: 8,
    borderRadius: 12, borderWidth: 2, borderColor: GOLD,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  giftIcon: { fontSize: 20 },

  portraitBox: { alignItems: 'center', marginTop: 36, marginBottom: 0 },
  portrait: { width: 190, height: 278 },

  card: {
    alignSelf: 'center',
    marginTop: 0,
    width: 330, height: 230,
    borderRadius: 18,
    borderWidth: 3, borderColor: GOLD,
    backgroundColor: CARD_BG,
    paddingTop: 10, paddingBottom: 12, paddingHorizontal: 14,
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

  profileTextWrap: { flex: 1, justifyContent: 'center' },
  profileText: { color: '#fff', opacity: 0.95, lineHeight: 18, fontSize: 12, textAlign: 'left' },
  profileButtons: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  chooseBtn: {
    height: 36, paddingHorizontal: 18, borderRadius: 12,
    backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center',
  },
  chooseText: { color: '#2B2B2B', fontWeight: '800' },

  cardCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  cardText: { color: '#fff', textAlign: 'center', lineHeight: 20, fontWeight: '700' },
  jokeButtons: { flexDirection: 'row', alignItems: 'center' },

  primaryBtn: {
    backgroundColor: GOLD, paddingHorizontal: 18, paddingVertical: 12,
    borderRadius: 14, alignItems: 'center', justifyContent: 'center', minWidth: 120, marginHorizontal: 8,
  },
  primaryText: { color: '#2E2E2E', fontWeight: '800', fontSize: 16 },

  roundBtn: {
    width: 44, height: 44, borderRadius: 12, borderWidth: 2, borderColor: GOLD,
    alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.15)',
  },
  icon: { width: 22, height: 22, resizeMode: 'contain' },
});