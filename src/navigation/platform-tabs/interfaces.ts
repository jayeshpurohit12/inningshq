import type React from 'react';
import type { LucideIcon } from 'lucide-react-native';
import type { SFSymbol } from 'sf-symbols-typescript';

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

export interface AndroidIconProps {
  focused: boolean;
  size: number;
  Icon: LucideIcon;
}
