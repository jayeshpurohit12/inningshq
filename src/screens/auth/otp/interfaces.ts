import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../../navigation/interfaces';

export type OtpRouteParams = AuthStackParamList['Otp'];
export type Props = NativeStackScreenProps<AuthStackParamList, 'Otp'>;
