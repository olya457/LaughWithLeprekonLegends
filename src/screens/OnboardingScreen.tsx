import React, { useRef, useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Dimensions,
  Image,
  ImageBackground,
  SafeAreaView,
  Animated,
  Easing,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

const { width: W } = Dimensions.get('window');
const GOLD = '#FFFF6A';

type Slide = {
  key: string;
  title: string;
  subtitle: string;
  src: any;
};

const SLIDES: Slide[] = [
  {
    key: 's1',
    title: 'Two leprechauns are waiting for you!',
    subtitle:
      'Choose the one who will give you jokes like gold — shiny and priceless!',
    src: require('../assets/onb_1.png'),
  },
  {
    key: 's2',
    title: 'Get a new joke every day or create your own!',
    subtitle:
      'Leprechauns will appreciate your humor — from “Lucky Laugh” to “Try Again!”.',
    src: require('../assets/onb_2.png'),
  },
  {
    key: 's3',
    title: 'Open 2 of 6 magical chests every day',
    subtitle:
      'Win unique wallpapers and build your collection of laughter!',
    src: require('../assets/onb_3.png'),
  },
];

export default function OnboardingScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Onboarding'>) {
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);

  const fade = useRef(new Animated.Value(0)).current;
  const slideY = fade.interpolate({ inputRange: [0, 1], outputRange: [20, 0] });

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [fade]);

  const onNext = () => {
    if (index < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    } else {
      navigation.replace('Tabs', { screen: 'Home' });
    }
  };

  const primaryLabel = useMemo(() => {
    if (index === 0) return 'Next';
    if (index === 1) return 'Continue';
    return 'Start';
  }, [index]);

  return (
    <ImageBackground
      source={require('../assets/background.png')}
      style={styles.bg}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safe}>
        <Animated.View style={[styles.contentWrap, { opacity: fade, transform: [{ translateY: slideY }] }]}>
          <View style={styles.logoTop}>
            <View style={styles.logoWrap}>
              <Image
                source={require('../assets/logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
          </View>

          <FlatList
            ref={listRef}
            data={SLIDES}
            keyExtractor={(i) => i.key}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const i = Math.round(e.nativeEvent.contentOffset.x / W);
              setIndex(i);
            }}
            renderItem={({ item }) => (
              <View style={{ width: W, paddingHorizontal: 24 }}>
                <View style={styles.cardOuter}>
                  <View style={styles.card}>
                    <Image source={item.src} style={styles.cardImage} />
                  </View>
                </View>

                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.subtitle}>{item.subtitle}</Text>
              </View>
            )}
          />
        </Animated.View>

        <View style={styles.bottomBar}>
          <Pressable style={styles.primaryBtn} onPress={onNext}>
            <Text style={styles.primaryText}>{primaryLabel}</Text>
          </Pressable>

          <Pressable
            style={styles.skipBtn}
            onPress={() => navigation.replace('Tabs', { screen: 'Home' })}
          >
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
  contentWrap: { flex: 1, marginTop: 50 },
  logoTop: { alignItems: 'center', marginTop: 8, marginBottom: 8 },
  logoWrap: {
    borderColor: GOLD,
    borderWidth: 3,
    borderRadius: 16,
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  logo: { width: 106, height: 106 },
  cardOuter: { alignItems: 'center', marginTop: 8, marginBottom: 16 },
  card: {
    borderRadius: 18,
    borderWidth: 3,
    borderColor: GOLD,
    backgroundColor: 'rgba(0,0,0,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  cardImage: { width: 280, height: 280, borderRadius: 12 },
  title: {
    marginTop: 6,
    textAlign: 'center',
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    paddingHorizontal: 16,
  },
  subtitle: {
    marginTop: 8,
    textAlign: 'center',
    color: '#ffffff',
    opacity: 0.9,
    fontSize: 15,
    lineHeight: 20,
    paddingHorizontal: 24,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  primaryBtn: {
    flex: 1,
    height: 52,
    backgroundColor: GOLD,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: '#2E2E2E',
    fontSize: 18,
    fontWeight: '800',
  },
  skipBtn: {
    width: 64,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  skipText: {
    color: GOLD,
    fontWeight: '800',
  },
});
