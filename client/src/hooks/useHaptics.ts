export function useHaptics() {
  const trigger = (pattern: 'hit' | 'miss' | 'destroy' | 'turn') => {
    if (!('vibrate' in navigator)) return;
    switch (pattern) {
      case 'hit':
        navigator.vibrate(50);
        break;
      case 'miss':
        navigator.vibrate(20);
        break;
      case 'destroy':
        navigator.vibrate([100, 50, 100]);
        break;
      case 'turn':
        navigator.vibrate(30);
        break;
    }
  };
  return { trigger };
}