import { useCallback, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { AuthApi } from '../../../apis/auth';
import { useAuth } from '../../../context/AuthContext';
import {
  QueryKeys,
  useCareerStatsQuery,
  useMeQuery,
} from '../../../hooks/useTournamentQueries';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';
import type { AppMode, MeResponse } from '../../../types/api';
import { getErrorMessage } from '../../../utils/error';
import {
  cleanupPickedImage,
  pickCroppedImage,
} from '../../../utils/imagePicker';
import type { Nav } from './interfaces';
import routes from '../../../routes';

export function useProfileScreen() {
  const navigation = useNavigation<Nav>();
  const queryClient = useQueryClient();
  const { phone, mode, canUseCreator, canSwitchMode, setMode, signOut } =
    useAuth();

  const meQuery = useMeQuery();
  const careerQuery = useCareerStatsQuery();
  const me = meQuery.data;
  const career = careerQuery.data;

  const [editOpen, setEditOpen] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isCreator = mode === 'creator' && canUseCreator;
  const displayName = me?.profile?.name?.trim() || phone || 'Player';
  const avatarUri = me?.profile?.avatar ?? null;
  const createdCups = useMemo(() => me?.created ?? [], [me?.created]);
  const previewCups = useMemo(() => createdCups.slice(0, 3), [createdCups]);

  const publishedCount = useMemo(
    () => createdCups.filter(c => c.status === 'published').length,
    [createdCups],
  );
  const draftCount = createdCups.length - publishedCount;

  const { refreshing: isRefetching, onRefresh: handleRefresh } =
    usePullToRefresh(() => [meQuery.refetch(), careerQuery.refetch()]);

  const handleChangeAvatar = useCallback(async () => {
    if (uploadingAvatar) return;
    const file = await pickCroppedImage('avatar', 'Profile Photo');
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const updated = await AuthApi.updateProfile({ avatarFile: file });
      queryClient.setQueryData<MeResponse>(QueryKeys.me, prev =>
        prev
          ? { ...prev, profile: { ...prev.profile, avatar: updated.avatar } }
          : prev,
      );
    } catch (err) {
      Alert.alert('Upload failed', getErrorMessage(err));
    } finally {
      cleanupPickedImage(file);
      setUploadingAvatar(false);
    }
  }, [uploadingAvatar, queryClient]);

  const handleSaveName = useCallback(
    async (rawName: string) => {
      const nextName = rawName.trim() || null;
      const updated = await AuthApi.updateProfile({ name: nextName });
      queryClient.setQueryData<MeResponse>(QueryKeys.me, prev =>
        prev
          ? { ...prev, profile: { ...prev.profile, name: updated.name } }
          : prev,
      );
      setEditOpen(false);
    },
    [queryClient],
  );

  const handleModeSwitch = useCallback(
    (next: AppMode) => {
      if (next !== mode) setMode(next);
    },
    [mode, setMode],
  );

  const handleOpenCup = useCallback(
    (cupId: number) => {
      navigation.navigate(routes.STANDINGS, { cupId });
    },
    [navigation],
  );

  const handleCreateCup = useCallback(() => {
    navigation.navigate(routes.CREATE_TOURNAMENT);
  }, [navigation]);

  const handleSignOut = useCallback(() => {
    Alert.alert('Sign out', 'End your current session on this device?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          setSigningOut(true);
          try {
            await signOut();
          } finally {
            setSigningOut(false);
          }
        },
      },
    ]);
  }, [signOut]);

  return {
    phone,
    me,
    career,
    isCreator,
    canSwitchMode,
    displayName,
    avatarUri,
    createdCups,
    previewCups,
    publishedCount,
    draftCount,
    editOpen,
    setEditOpen,
    uploadingAvatar,
    signingOut,
    isLoading: meQuery.isLoading && !me,
    isRefetching,
    handleRefresh,
    handleChangeAvatar,
    handleSaveName,
    handleModeSwitch,
    handleOpenCup,
    handleCreateCup,
    handleSignOut,
  };
}
