import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/interfaces';
import type { ExtraType } from '../../../types/api';

export type Props = NativeStackScreenProps<AppStackParamList, 'LiveScoring'>;

export type ExtraModalKind = Exclude<ExtraType, 'penalty'> | 'sevenPlus';
