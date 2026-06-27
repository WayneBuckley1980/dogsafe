import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useResponsiveLayout } from '@/src/hooks/useResponsiveLayout';

interface ResponsiveContainerProps {
  children: ReactNode;
}

export function ResponsiveContainer({ children }: ResponsiveContainerProps) {
  const { isDesktopLike, contentMaxWidth } = useResponsiveLayout();

  if (!isDesktopLike) {
    return <>{children}</>;
  }

  return (
    <View style={styles.outer}>
      <View style={[styles.inner, contentMaxWidth ? { maxWidth: contentMaxWidth } : null]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#E8EEF5',
  },
  inner: {
    flex: 1,
    width: '100%',
  },
});
