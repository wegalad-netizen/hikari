import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Linking } from 'react-native';
import Constants from 'expo-constants';
import * as IntentLauncher from 'expo-intent-launcher';
import { Directory, File, Paths } from 'expo-file-system';
import { APP_BUILD, GITHUB_REPO } from '../version';

const UpdateContext = createContext(null);

const RELEASE_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

export function UpdateProvider({ children }) {
  const [latest, setLatest] = useState(null);
  const [phase, setPhase] = useState('idle'); // idle | checking | downloading | ready | latest | dev | error
  const [error, setError] = useState(null);
  const fileRef = useRef(null);
  const busyRef = useRef(false);
  const isExpoGo = Constants.executionEnvironment === 'storeClient';

  const openReleasePage = useCallback(() => {
    setLatest((rel) => {
      const url = rel?.page || `https://github.com/${GITHUB_REPO}/releases/latest`;
      Linking.openURL(url).catch(() => {});
      return rel;
    });
  }, []);

  const check = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setError(null);
    setPhase('checking');
    try {
      const res = await fetch(RELEASE_API, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
      const data = await res.json();
      const match = /^build-(\d+)$/.exec(data.tag_name || '');
      const build = match ? Number(match[1]) : 0;
      const apk = (data.assets || []).find((a) => (a.name || '').endsWith('.apk'));
      const rel = {
        build,
        tag: data.tag_name,
        name: data.name,
        url: apk?.browser_download_url,
        page: data.html_url,
      };
      setLatest(rel);

      if (!APP_BUILD) {
        // Dev / Expo Go: nothing to install, just show what's out there.
        setPhase('dev');
        return;
      }
      if (!build || build <= APP_BUILD) {
        setPhase('latest');
        return;
      }
      if (!rel.url) {
        setPhase('error');
        setError('The latest release has no APK attached.');
        return;
      }

      setPhase('downloading');
      const dir = new Directory(Paths.document, 'updates');
      if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
      const dest = new File(dir, `hikari-${build}.apk`);
      if (!(dest.exists && dest.size > 0)) {
        await File.downloadFileAsync(rel.url, dest);
      }
      fileRef.current = dest;
      setPhase('ready');
    } catch (e) {
      setError(String(e?.message || e));
      setPhase('error');
    } finally {
      busyRef.current = false;
    }
  }, []);

  const install = useCallback(async () => {
    const file = fileRef.current;
    if (!file) {
      openReleasePage();
      return;
    }
    if (isExpoGo) {
      openReleasePage();
      return;
    }
    try {
      const pkg = Constants.expoConfig?.android?.package;
      const base = Paths.document.uri.replace(/\/$/, '');
      const relPath = file.uri.startsWith(base) ? file.uri.slice(base.length) : `/${file.name}`;
      const contentUri = `content://${pkg}.FileSystemFileProvider/expo_files${relPath}`;
      await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
        data: contentUri,
        type: 'application/vnd.android.package-archive',
        flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
      });
    } catch (e) {
      setError(String(e?.message || e));
      openReleasePage();
    }
  }, [isExpoGo, openReleasePage]);

  useEffect(() => {
    check();
  }, [check]);

  const value = useMemo(
    () => ({ latest, phase, error, check, install, openReleasePage, isExpoGo, appBuild: APP_BUILD }),
    [latest, phase, error, check, install, openReleasePage, isExpoGo]
  );

  return <UpdateContext.Provider value={value}>{children}</UpdateContext.Provider>;
}

export function useUpdate() {
  const ctx = useContext(UpdateContext);
  if (!ctx) throw new Error('useUpdate must be used inside UpdateProvider');
  return ctx;
}
