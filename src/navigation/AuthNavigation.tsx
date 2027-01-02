import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import routes from '../routes';
import LoginScreen from '../screens/auth/login';
import OtpScreen from '../screens/auth/otp';
import type { AuthStackParamList } from './interfaces';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigation: React.FC = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, statusBarStyle: 'dark' }}>
    <Stack.Screen name={routes.LOGIN} component={LoginScreen} />
    <Stack.Screen name={routes.OTP} component={OtpScreen} />
  </Stack.Navigator>
);

export default AuthNavigation;
