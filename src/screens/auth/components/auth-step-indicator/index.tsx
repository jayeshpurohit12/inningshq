import React, { memo } from 'react';
import { View } from 'react-native';
import styles from './styles';

export interface AuthStepIndicatorProps {
  activeStep: number;
  totalSteps?: number;
}

export const AuthStepIndicator: React.FC<AuthStepIndicatorProps> = memo(
  ({ activeStep, totalSteps = 2 }) => (
    <View
      style={styles.stepPill}
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 1,
        max: totalSteps,
        now: Math.min(Math.max(activeStep + 1, 1), totalSteps),
      }}
    >
      {Array.from({ length: totalSteps }, (_, index) => (
        <View
          key={index}
          style={index === activeStep ? styles.stepDotActive : styles.stepDot}
        />
      ))}
    </View>
  ),
);

AuthStepIndicator.displayName = 'AuthStepIndicator';

export default AuthStepIndicator;
