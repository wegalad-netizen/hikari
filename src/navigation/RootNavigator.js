import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MiniPlayer from '../components/MiniPlayer';
import { useUpdate } from '../store/UpdateContext';
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import LibraryScreen from '../screens/LibraryScreen';
import RanksScreen from '../screens/RanksScreen';
import ProfileScreen from '../screens/ProfileScreen';
import PlayerScreen from '../screens/PlayerScreen';
import QueueScreen from '../screens/QueueScreen';
import YouTubePlayerScreen from '../screens/YouTubePlayerScreen';
import YouTubeSearchScreen from '../screens/YouTubeSearchScreen';
import CollectionScreen from '../screens/CollectionScreen';
import AlbumScreen from '../screens/AlbumScreen';
import PlaylistScreen from '../screens/PlaylistScreen';
import LikedSongsScreen from '../screens/LikedSongsScreen';
import DownloadsScreen from '../screens/DownloadsScreen';
import WrappedScreen from '../screens/WrappedScreen';
import { colors, TAB_BAR_HEIGHT } from '../theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TAB_ICONS = {
  Home: ['home', 'home-outline'],
  Search: ['search', 'search-outline'],
  Library: ['library', 'library-outline'],
  Ranks: ['podium', 'podium-outline'],
  Profile: ['person', 'person-outline'],
};

function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { phase } = useUpdate();
  return (
    <View style={styles.tabsRoot}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.text,
          tabBarInactiveTintColor: colors.faint,
          tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
          tabBarStyle: {
            backgroundColor: colors.bg,
            borderTopColor: colors.border,
            borderTopWidth: StyleSheet.hairlineWidth,
            height: TAB_BAR_HEIGHT + insets.bottom,
            paddingTop: 8,
            paddingBottom: insets.bottom,
          },
          tabBarIcon: ({ color, focused }) => {
            const [active, inactive] = TAB_ICONS[route.name] || ['ellipse', 'ellipse-outline'];
            return <Ionicons name={focused ? active : inactive} size={21} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Search" component={SearchScreen} />
        <Tab.Screen name="Library" component={LibraryScreen} />
        <Tab.Screen name="Ranks" component={RanksScreen} />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            tabBarBadge: phase === 'ready' ? ' ' : undefined,
            tabBarBadgeStyle: {
              backgroundColor: colors.accent,
              minWidth: 8,
              maxHeight: 8,
              borderRadius: 4,
              marginTop: -2,
            },
          }}
        />
      </Tab.Navigator>
      <MiniPlayer />
    </View>
  );
}

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.bg,
    card: colors.bg,
    text: colors.text,
    border: colors.border,
    notification: colors.accent2,
  },
};

export default function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="Tabs" component={TabsLayout} />
        <Stack.Screen
          name="Player"
          component={PlayerScreen}
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="Queue" component={QueueScreen} />
        <Stack.Screen name="YouTubePlayer" component={YouTubePlayerScreen} />
        <Stack.Screen name="YouTubeSearch" component={YouTubeSearchScreen} />
        <Stack.Screen name="Collection" component={CollectionScreen} />
        <Stack.Screen name="Album" component={AlbumScreen} />
        <Stack.Screen name="Playlist" component={PlaylistScreen} />
        <Stack.Screen name="LikedSongs" component={LikedSongsScreen} />
        <Stack.Screen name="Downloads" component={DownloadsScreen} />
        <Stack.Screen name="Wrapped" component={WrappedScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabsRoot: { flex: 1, backgroundColor: colors.bg },
});
