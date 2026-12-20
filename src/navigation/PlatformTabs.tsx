import React, { memo } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createBottomTabNavigator,
  type BottomTabBarButtonProps,
} from '@react-navigation/bottom-tabs';
import {
  createNativeBottomTabNavigator,
  type NativeBottomTabIcon,
} from '@react-navigation/bottom-tabs/unstable';
import type { LucideIcon } from 'lucide-react-native';
import type { SFSymbol } from 'sf-symbols-typescript';
import Colors from '../constants/Colors';
import { scale } from '../constants/Layout';

export interface PlatformTabConfig {
  name: string;
  component: React.ComponentType<any>;
  label: string;
  ios: {
    symbol: SFSymbol;
    activeSymbol: SFSymbol;
  };
  android: {
    Icon: LucideIcon;
  };
}

interface AndroidIconProps {
  focused: boolean;
  size: number;
  Icon: LucideIcon;
}

const AndroidTabBarIcon = memo(({ focused, size, Icon }: AndroidIconProps) => (
  <>
    {focused ? <View style={styles.topIndicator} /> : null}
    <Icon
      size={scale(Math.max(size - 2, 18))}
      color={focused ? Colors.indigo : Colors.textMuted}
      strokeWidth={focused ? 2.4 : 1.9}
    />
  </>
));

const makeAndroidTabIcon =
  (Icon: LucideIcon) =>
  ({ focused, size }: { focused: boolean; size: number }) =>
    <AndroidTabBarIcon focused={focused} size={size} Icon={Icon} />;

const makeIOSTabIcon =
  (symbol: SFSymbol, activeSymbol: SFSymbol) =>
  ({ focused }: { focused: boolean }): NativeBottomTabIcon => ({
    type: 'sfSymbol',
    name: focused ? activeSymbol : symbol,
  });

const NoRippleTabBarButton = (props: BottomTabBarButtonProps) => (
  <Pressable
    {...props}
    android_ripple={{ color: Colors.transparent }}
    style={props.style}
  />
);

const NativeTab = createNativeBottomTabNavigator();
const JSBottomTab = createBottomTabNavigator();

const IOSTabNavigator: React.FC<{ tabs: readonly PlatformTabConfig[] }> = ({
  tabs,
}) => (
  <NativeTab.Navigator
    screenOptions={{
      tabBarLabelVisibilityMode: 'labeled',
      tabBarLabelStyle: styles.iosTabBarLabel,
      tabBarActiveTintColor: Colors.indigo,
      tabBarInactiveTintColor: Colors.textMuted,
      headerShown: false,
      lazy: true,
      tabBarActiveIndicatorEnabled: false,
    }}
  >
    {tabs.map(tab => (
      <NativeTab.Screen
        key={tab.name}
        name={tab.name}
        component={tab.component}
        options={{
          tabBarLabel: tab.label,
          tabBarIcon: makeIOSTabIcon(tab.ios.symbol, tab.ios.activeSymbol),
        }}
      />
    ))}
  </NativeTab.Navigator>
);

const AndroidTabNavigator: React.FC<{ tabs: readonly PlatformTabConfig[] }> = ({
  tabs,
}) => {
  const insets = useSafeAreaInsets();
  const androidPaddingStyle = { paddingBottom: insets.bottom };

  return (
    <View style={[styles.androidContainer, androidPaddingStyle]}>
      <JSBottomTab.Navigator
        screenOptions={{
          tabBarShowLabel: true,
          tabBarStyle: styles.androidTabBarStyle,
          tabBarLabelStyle: styles.androidTabBarLabel,
          tabBarIconStyle: styles.androidTabBarIcon,
          tabBarActiveTintColor: Colors.indigo,
          tabBarInactiveTintColor: Colors.textMuted,
          headerShown: false,
          tabBarButton: NoRippleTabBarButton,
        }}
      >
        {tabs.map(tab => (
          <JSBottomTab.Screen
            key={tab.name}
            name={tab.name}
            component={tab.component}
            options={{
              tabBarLabel: tab.label,
              tabBarIcon: makeAndroidTabIcon(tab.android.Icon),
            }}
          />
        ))}
      </JSBottomTab.Navigator>
    </View>
  );
};

export const PlatformTabs: React.FC<{ tabs: readonly PlatformTabConfig[] }> = ({
  tabs,
}) =>
  Platform.OS === 'ios' ? (
    <IOSTabNavigator tabs={tabs} />
  ) : (
    <AndroidTabNavigator tabs={tabs} />
  );

const styles = StyleSheet.create({
  iosTabBarLabel: {
    fontSize: scale(9.5),
    fontWeight: '600',
  },
  androidContainer: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  androidTabBarStyle: {
    paddingBottom: 0,
    height: scale(65),
    elevation: 0,
    shadowColor: Colors.surface,
    backgroundColor: Colors.surface,
    borderTopWidth: 0,
    borderTopLeftRadius: scale(25),
    borderTopRightRadius: scale(25),
  },
  androidTabBarLabel: {
    fontSize: scale(12),
    fontWeight: '600',
    marginTop: scale(5),
  },
  androidTabBarIcon: {
    marginTop: scale(10),
  },
  topIndicator: {
    position: 'absolute',
    width: '100%',
    height: scale(3),
    backgroundColor: Colors.indigo,
    alignSelf: 'center',
    top: scale(-15),
    borderRadius: scale(30),
  },
});

export default PlatformTabs;
