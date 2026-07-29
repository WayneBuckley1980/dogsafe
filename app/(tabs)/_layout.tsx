import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { useResponsiveLayout } from '@/src/hooks/useResponsiveLayout';
import { TabIcon } from '@/src/components/TabIcon';

export default function TabLayout() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const { isDesktopLike } = useResponsiveLayout();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme].tint,
        headerShown: useClientOnlyValue(false, true),
        tabBarPosition: isDesktopLike ? 'top' : 'bottom',
        tabBarStyle: isDesktopLike
          ? {
              height: 56,
              borderBottomWidth: 1,
              borderBottomColor: '#ddd',
            }
          : undefined,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color }) => <TabIcon name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="windows"
        options={{
          title: t('tabs.walkTimes'),
          tabBarIcon: ({ color }) => <TabIcon name="windows" color={color} />,
        }}
      />
      <Tabs.Screen
        name="log"
        options={{
          title: t('tabs.log'),
          headerTitle: t('tabs.logHeader'),
          tabBarIcon: ({ color }) => <TabIcon name="log" color={color} />,
        }}
      />
      <Tabs.Screen
        name="dogs"
        options={{
          title: t('tabs.dogs'),
          headerShown: false,
          tabBarIcon: ({ color }) => <TabIcon name="dogs" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('tabs.settings'),
          tabBarIcon: ({ color }) => <TabIcon name="settings" color={color} />,
        }}
      />
    </Tabs>
  );
}
