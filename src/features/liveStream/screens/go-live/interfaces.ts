import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../../navigation/interfaces';
import type routes from '../../../../routes';

export type GoLiveScreenProps = NativeStackScreenProps<
  AppStackParamList,
  typeof routes.GO_LIVE
>;
