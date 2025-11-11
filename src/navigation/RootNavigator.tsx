import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import LoaderScreen from '../screens/LoaderScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import MainTabs from './MainTabs';
import PrizeScreen from '../screens/PrizeScreen';


const Stack = createNativeStackNavigator<RootStackParamList>();


export default function RootNavigator() {
return (
<Stack.Navigator screenOptions={{ headerShown: false }}>
<Stack.Screen name="Loader" component={LoaderScreen} />
<Stack.Screen name="Onboarding" component={OnboardingScreen} />
<Stack.Screen name="Tabs" component={MainTabs} />
<Stack.Screen name="Prize" component={PrizeScreen} />
</Stack.Navigator>
);
}