import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LibraryProvider } from './src/store/LibraryContext';
import { PlayerProvider } from './src/store/PlayerContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <LibraryProvider>
        <PlayerProvider>
          <StatusBar style="light" />
          <RootNavigator />
        </PlayerProvider>
      </LibraryProvider>
    </SafeAreaProvider>
  );
}
