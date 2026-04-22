import { useEffect, useState } from 'react';
import { audioManager } from '../audio/AudioManager.js';

export function useAudio() {
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        await audioManager.init();
        setInitialized(true);
      } catch (e) {
        console.warn('Audio init failed:', e);
      }
    };
    init();
  }, []);

  const play = (sound: Parameters<typeof audioManager.play>[0]) => {
    if (initialized) {
      audioManager.play(sound);
    }
  };

  return { play, initialized };
}