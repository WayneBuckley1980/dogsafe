import { Platform, useWindowDimensions } from 'react-native';

const DESKTOP_MIN_WIDTH = 900;

export function useResponsiveLayout() {
  const { width, height } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const isDesktop = isWeb && width >= DESKTOP_MIN_WIDTH;
  const isElectron =
    isWeb &&
    ((typeof navigator !== 'undefined' &&
      navigator.userAgent.toLowerCase().includes('electron')) ||
      (typeof window !== 'undefined' && window.dogsafeDesktop?.isElectron === true));

  return {
    width,
    height,
    isWeb,
    isDesktop,
    isElectron,
    isDesktopLike: isDesktop || isElectron,
    contentMaxWidth: isDesktop ? 1100 : undefined,
  };
}
