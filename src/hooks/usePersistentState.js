import { useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * useState that hydrates from AsyncStorage once and saves (debounced) on changes.
 */
export function usePersistentState(key, initial) {
  const [state, setState] = useState(initial);
  const [hydrated, setHydrated] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (!alive) return;
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (
              parsed &&
              typeof parsed === 'object' &&
              !Array.isArray(parsed) &&
              initial &&
              typeof initial === 'object' &&
              !Array.isArray(initial)
            ) {
              setState({ ...initial, ...parsed });
            } else {
              setState(parsed);
            }
          } catch {
            // ignore corrupt storage
          }
        }
        setHydrated(true);
      })
      .catch(() => alive && setHydrated(true));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      AsyncStorage.setItem(key, JSON.stringify(state)).catch(() => {});
    }, 350);
    return () => clearTimeout(timer.current);
  }, [key, state, hydrated]);

  return [state, setState, hydrated];
}
