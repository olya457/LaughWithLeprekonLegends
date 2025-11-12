import React from 'react';
import { View, Image, StyleSheet, Platform, StyleProp, ViewStyle } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { TabsParamList } from './types';

import HomeScreen from '../screens/HomeScreen';
import SavedNoSaveScreen from '../screens/SavedNoSaveScreen';
import JokeScreen from '../screens/JokeScreen';
import CollectionNoDataScreen from '../screens/CollectionNoDataScreen';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Tab = createBottomTabNavigator<TabsParamList>();

const TAB_HEIGHT = 64;
const H_MARGIN = 56;

function TabBarBackground() {
  const insets = useSafeAreaInsets();
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      <View
        style={[
          styles.bgPill,
          {
            height: '100%',
            paddingBottom: Math.max(insets.bottom, Platform.OS === 'android' ? 6 : 0),
          } as StyleProp<ViewStyle>,
        ]}
      />
    </View>
  );
}

const ICONS = {
  Home: {
    active: require('../assets/tab_home_active.png'),
    inactive: require('../assets/tab_home.png'),
  },
  SavedNoSave: {
    active: require('../assets/tab_bookmark_active.png'),
    inactive: require('../assets/tab_bookmark.png'),
  },
  Joke: {
    active: require('../assets/tab_edit_active.png'),
    inactive: require('../assets/tab_edit.png'),
  },
  CollectionNoData: {
    active: require('../assets/tab_jar_active.png'),
    inactive: require('../assets/tab_jar.png'),
  },
} as const;

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,

        tabBarStyle: {
          position: 'absolute',
          left: H_MARGIN,
          right: H_MARGIN,
          bottom: 10,
          height: TAB_HEIGHT,
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 0,
          overflow: 'hidden', 
        },

        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: 8,
        },

        tabBarBackground: () => <TabBarBackground />,

        tabBarIcon: ({ focused }) => {
          const key = route.name as keyof typeof ICONS;
          const src = focused ? ICONS[key].active : ICONS[key].inactive;
          return <Image source={src} style={styles.icon} resizeMode="contain" />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="SavedNoSave" component={SavedNoSaveScreen} />
      <Tab.Screen name="Joke" component={JokeScreen} />
      <Tab.Screen name="CollectionNoData" component={CollectionNoDataScreen} />
    </Tab.Navigator>
  );
}

const GOLD = '#FFE86A';
const GREEN2 = '#045409ff';

const styles = StyleSheet.create({
  icon: { width: 28, height: 28 },

  bgPill: {
    borderRadius: 22,
    borderWidth: 2,
    borderColor: GOLD,
    backgroundColor: GREEN2,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});
