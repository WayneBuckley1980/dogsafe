import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS = {
  home: 'home' as IconName,
  windows: 'time' as IconName,
  log: 'book' as IconName,
  dogs: 'paw' as IconName,
  settings: 'settings' as IconName,
};

interface TabIconProps {
  name: keyof typeof TAB_ICONS;
  color: ColorValue;
  size?: number;
}

/** Cross-platform tab icons — works in Expo Go, dev builds, web, and desktop. */
export function TabIcon({ name, color, size = 24 }: TabIconProps) {
  return <Ionicons name={TAB_ICONS[name]} size={size} color={color} />;
}
