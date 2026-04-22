import { useMemo } from 'react';

export function useMobilePerformance() {
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  // Consider mobile as potentially low-end, but don't rely on regress metric
  const isLowEnd = isMobile;
  
  return useMemo(() => ({
    isMobile,
    isLowEnd,
    dpr: isLowEnd ? 1.5 : 2,
    shadows: !isLowEnd,
    enableVFX: !isLowEnd,
  }), [isLowEnd, isMobile]);
}