import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, ImageBackground, Image, SafeAreaView } from 'react-native';
import { WebView } from 'react-native-webview';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

export default function LoaderScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Loader'>) {
  useEffect(() => {
    const t = setTimeout(() => navigation.replace('Onboarding'), 5000);
    return () => clearTimeout(t);
  }, [navigation]);

  const html = useMemo(
    () => `
<!doctype html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<style>
  html,body{margin:0;padding:0;background:transparent}
  .loading-box{width:150px;height:150px;display:flex;justify-content:center;align-items:center;gap:10px;margin:0 auto}
  .WH{width:20px;height:70px}
  .color{background-color:#FFFF6A}
  .animation{animation:Loading 1s infinite cubic-bezier(0.68,-0.55,0.27,1.55)}
  @keyframes Loading{
    0%{height:0}25%{height:70px}50%{height:70px;transform:rotate(10deg)}
    75%{height:70px;transform:rotate(0deg)}100%{height:0}
  }
  .wrap{width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:transparent}
</style>
</head>
<body>
  <div class="wrap">
    <div class="loading-box">
      <div class="WH color animation"></div>
      <div class="WH color animation" style="animation-delay:.1s"></div>
      <div class="WH color animation" style="animation-delay:.2s"></div>
      <div class="WH color animation" style="animation-delay:.3s"></div>
    </div>
  </div>
</body>
</html>`,
    []
  );

  return (
    <ImageBackground source={require('../assets/background.png')} style={s.bg} resizeMode="cover">
      <SafeAreaView style={s.safe}>
        <View style={s.spacer} />
        <View style={s.center}>
          <View style={s.logoWrap}>
            <Image source={require('../assets/logo.png')} style={s.logo} resizeMode="contain" />
          </View>
        </View>
        <View style={s.bottom}>
          <View style={s.webBox}>
            <WebView
              originWhitelist={['*']}
              source={{ html, baseUrl: '' }}
              style={s.web}
              javaScriptEnabled
              scrollEnabled={false}
              automaticallyAdjustContentInsets={false}
            />
          </View>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const BORDER = '#FFFF6A';

const s = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 16, justifyContent: 'space-between' },
  spacer: { height: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
 
  logoWrap: {
    borderColor: BORDER,
    borderWidth: 4,
    borderRadius: 28,
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.08)',
    marginTop: -40,
  },
  logo: { width: 325, height: 325 },
  bottom: { alignItems: 'center', marginBottom: 16 },
  webBox: { width: 150, height: 150, overflow: 'hidden', borderRadius: 12 },
  web: { width: 150, height: 150, backgroundColor: 'transparent' },
});
