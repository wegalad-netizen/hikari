# Hikari

A mobile music player inspired by [hidara](https://hidara.pages.dev), built with Expo and React Native.

Hikari streams full-length songs from the [Audius](https://audius.co) catalog (no API key needed), keeps your playlists and likes on-device, downloads songs for offline playback, shows lyrics, plays in the background, and tracks your listening for leaderboards and a Wrapped recap.

## Features

- **Home** - recently played, "Made for you" mixes, and your on-repeat songs
- **Search** - songs, albums and artists from the Audius catalog
- **Player** - full-screen now playing with seek bar, shuffle, repeat, queue and lyrics
- **Library** - playlists, liked songs, downloads, recently played
- **Downloads** - save songs locally with `expo-file-system` and play them offline
- **Ranks** - weekly / all-time / last-24h leaderboards, built from your real listening minutes
- **Wrapped** - your top songs, artists and genres for the week, month, year or all time
- **YouTube** - play full songs through YouTube's official player (paste a link, or search with an API key)
- **Sinhala mixes** - Sinhala Gold and Sinhala Classics, streamed from the Internet Archive
- **In-app updates** - the app checks GitHub Releases on launch, downloads the new APK automatically and installs it with one tap
- **Profile** - listening stats, history reset and app info

Listening time, likes, playlists and downloads are persisted with AsyncStorage.

## Tech

- Expo SDK 58 / React Native / React 19
- `expo-audio` for playback
- React Navigation (bottom tabs + native stack)
- `expo-file-system` for offline downloads
- Audius API for the catalog, Internet Archive for Sinhala music, lyrics.ovh for lyrics, YouTube's official player for YouTube songs

## Run it

```bash
npm install
npx expo start
```

Then scan the QR code with Expo Go (it must support SDK 58).

## Build an APK

This repo ships with a GitHub Actions workflow (`.github/workflows/build-apk.yml`). Every push to `main` (or a manual run from the Actions tab):

1. runs `expo prebuild` to generate the native Android project,
2. builds a release APK with Gradle (`arm64-v8a`),
3. uploads it as a build artifact **and** attaches it to a GitHub Release.

Open the **Releases** page of this repo and download the latest `app-release.apk` to install it on your phone.

## YouTube

- Open **Search → YouTube** and paste any YouTube / YouTube Music link to play it.
- To search YouTube directly, create a YouTube Data API v3 key and set `EXPO_PUBLIC_YOUTUBE_API_KEY` (locally in `.env`, or as a repo secret named `EXPO_PUBLIC_YOUTUBE_API_KEY` for the APK build).
- Full songs play through YouTube's official embedded player, ads included, as YouTube requires. Raw audio extraction is intentionally not part of Hikari.

## Updates

Every APK build gets a build number (`build-N` release tag). On launch Hikari asks GitHub for the latest release; if it is newer it downloads the APK in the background and shows **Install** in Profile. Android always asks you to confirm the install - silent installs are not allowed. You may need to allow "install unknown apps" for Hikari the first time.

## Notes

- Songs stream in full from Audius, and play in the background with lock-screen controls in the built APK.
- Friends shown in Ranks are sample profiles; your own numbers are real. A real social backend would be the next step.
- This is an original UI inspired by hidara's feature set, not a copy of its assets or code.
