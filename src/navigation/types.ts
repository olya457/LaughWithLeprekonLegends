import type { NavigatorScreenParams } from '@react-navigation/native';
export type TabsParamList = {
Home: undefined;
SavedNoSave: undefined;
Joke: undefined; 
CollectionNoData: undefined;
};

export type RootStackParamList = {
Loader: undefined;
Onboarding: undefined;
Tabs: NavigatorScreenParams<TabsParamList>;
Prize: { from?: 'Joke' | 'Other' } | undefined;
};