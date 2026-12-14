import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LibraryProvider } from './src/store/LibraryContext';
import { PlayerProvider } from './src/store/PlayerContext';
import { UpdateProvider } from './src/store/UpdateContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <LibraryProvider>
        <PlayerProvider>
          <UpdateProvider>
            <StatusBar style="light" />
            <RootNavigator />
          </UpdateProvider>
        </PlayerProvider>
      </LibraryProvider>
    </SafeAreaProvider>
  );
}
