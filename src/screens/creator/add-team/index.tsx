import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { Formik, type FormikProps } from 'formik';
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Lock,
  Pencil,
  Trash2,
  Users,
  X,
} from 'lucide-react-native';
import * as Yup from 'yup';
import { CreatorCupsApi } from '../../../apis/creator/cups';
import PrimaryButton from '../../../components/common/primary-button';
import StatusPill from '../../../components/common/status-pill';
import TeamCrest from '../../../components/common/team-crest';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import {
  QueryKeys,
  useCupDetailsQuery,
} from '../../../hooks/useTournamentQueries';
import { isTournamentFinished } from '../../../constants/Tournament';
import type { PlayerGender, PlayerRole } from '../../../types/api';
import { formatRoleShort } from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';
import {
  patchPlayerInCupCache,
  patchTeamInCaches,
} from '../../../utils/queryCache';
import type { UploadImageFile } from '../../../utils/formData';
import {
  cleanupPickedImage,
  pickCroppedImage,
} from '../../../utils/imagePicker';

import styles from './styles';
import type { Props, RosterEntry, RosterRowProps } from './interfaces';
import routes from '../../../routes';

interface PlayerFormValues {
  name: string;
  digits: string;
  gender: PlayerGender;
  role: PlayerRole;
}

const GENDERS: ReadonlyArray<{ value: PlayerGender; label: string }> = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

const ROLES: ReadonlyArray<{ value: PlayerRole; label: string }> = [
  { value: 'player', label: 'Player' },
  { value: 'captain', label: 'Captain' },
  { value: 'vice', label: 'Vice-capt' },
];

function isDeletedPlayer(player: { deleted?: boolean; phone?: string }) {
  return Boolean(player.deleted || player.phone?.startsWith('deleted:'));
}

function buildPlayerSchema(allowEmptyPhone: boolean) {
  return Yup.object({
    name: Yup.string()
      .trim()
      .min(2, 'Enter the player name')
      .max(100, 'Name must be 100 characters or fewer')
      .required('Player name is required'),
    digits: allowEmptyPhone
      ? Yup.string().matches(/^\d{10}$/, {
        message: 'Enter a 10-digit mobile number',
        excludeEmptyString: true,
      })
      : Yup.string()
        .matches(/^\d{10}$/, 'Enter a 10-digit mobile number')
        .required('Mobile number is required'),
    gender: Yup.mixed<PlayerGender>()
      .oneOf(['male', 'female', 'other'])
      .required(),
    role: Yup.mixed<PlayerRole>().oneOf(['captain', 'vice', 'player']).required(),
  });
}

const RosterRow = memo(
  ({
    player,
    index,
    isLast,
    locked,
    editing,
    onEdit,
    onRemove,
  }: RosterRowProps) => {
    const deleted = isDeletedPlayer(player);
    return (
      <View
        style={[
          styles.rosterRow,
          isLast && styles.rosterRowLast,
          editing && styles.rosterRowEditing,
        ]}
      >
        <View style={styles.idxBadge}>
          <Text style={styles.idxText}>{index + 1}</Text>
        </View>
        <View style={styles.rosterBody}>
          <Text style={styles.rosterName} numberOfLines={1}>
            {player.name}
          </Text>
          <Text style={styles.rosterPhone}>
            {deleted || !player.phone
              ? 'Deleted user'
              : `+91 ••••• ${player.phone.slice(-5)}`}{' '}
            · {player.gender[0].toUpperCase() + player.gender.slice(1)}
          </Text>
        </View>
        <StatusPill
          label={formatRoleShort(player.role)}
          tone={
            player.role === 'captain'
              ? 'lime'
              : player.role === 'vice'
                ? 'indigo'
                : 'muted'
          }
        />
        {!locked ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit ${player.name}`}
            hitSlop={6}
            onPress={() => onEdit(index)}
            style={styles.editPlayerBtn}
          >
            <Pencil size={scale(13)} color={Colors.indigo} strokeWidth={2.2} />
          </Pressable>
        ) : null}
        {!locked ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${player.name}`}
            hitSlop={6}
            onPress={() => onRemove(index)}
            style={styles.deleteBtn}
          >
            <Trash2 size={scale(14)} color={Colors.wicket} strokeWidth={2.2} />
          </Pressable>
        ) : null}
      </View>
    );
  },
);

export const AddTeamScreen: React.FC<Props> = ({ route, navigation }) => {
  const { cupId, teamId } = route.params;
  const isEditing = Boolean(teamId);
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { data: cup } = useCupDetailsQuery(cupId);

  const [loadingTeam, setLoadingTeam] = useState(isEditing);
  const [rosterLocked, setRosterLocked] = useState(false);
  const [cupFinishedFromApi, setCupFinishedFromApi] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [existingIcon, setExistingIcon] = useState<string | null>(null);
  const [iconFile, setIconFile] = useState<UploadImageFile | null>(null);
  const iconRef = useRef<UploadImageFile | null>(null);
  const formikRef = useRef<FormikProps<PlayerFormValues>>(null);
  const [roster, setRoster] = useState<RosterEntry[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [focusedField, setFocusedField] = useState<
    null | 'team' | 'player' | 'phone'
  >(null);
  const [saving, setSaving] = useState(false);

  const requiredSize = cup?.size ?? 11;
  const savedTeams = cup?.teams ?? [];

  useEffect(() => {
    iconRef.current = iconFile;
  }, [iconFile]);

  useEffect(() => {
    return () => {
      if (iconRef.current) cleanupPickedImage(iconRef.current);
    };
  }, []);

  useEffect(() => {
    if (!teamId) return;
    let cancelled = false;
    setLoadingTeam(true);
    CreatorCupsApi.getTeam(cupId, teamId)
      .then(data => {
        if (cancelled) return;
        setTeamName(data.name);
        setExistingIcon(data.icon);
        setRosterLocked(data.locked);
        setCupFinishedFromApi(Boolean(data.isFinished));
        setRoster(
          data.players.map(p => {
            const deleted = isDeletedPlayer(p);
            return {
              id: p.id,
              name: p.name,
              phone: deleted ? '' : p.phone,
              gender: p.gender === 'unspecified' ? 'other' : p.gender,
              role: p.role,
              ...(deleted ? { deleted: true } : {}),
            };
          }),
        );
      })
      .catch(err => {
        if (!cancelled) {
          Alert.alert('Could not load team', getErrorMessage(err));
          navigation.goBack();
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingTeam(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cupId, teamId, navigation]);

  const isFinished = isTournamentFinished(cup) || cupFinishedFromApi;
  const effectiveRosterLocked = rosterLocked || isFinished;
  const hasCaptain = useMemo(
    () => roster.some(p => p.role === 'captain'),
    [roster],
  );
  const hasVice = useMemo(() => roster.some(p => p.role === 'vice'), [roster]);
  const isSquadFull = roster.length >= requiredSize;
  const formDisabled =
    effectiveRosterLocked || (isSquadFull && editingIndex === null);
  const canSave = isFinished
    ? false
    : effectiveRosterLocked
      ? teamName.trim().length >= 2
      : teamName.trim().length >= 2 &&
      roster.length === requiredSize &&
      hasCaptain &&
      hasVice;
  const progressPct = Math.min(
    100,
    Math.round((roster.length / Math.max(requiredSize, 1)) * 100),
  );

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(14)),
    }),
    [insets.top],
  );
  const footerPadding = useMemo(
    () => ({
      paddingBottom: Math.max(
        insets.bottom + verticalScale(10),
        verticalScale(16),
      ),
    }),
    [insets.bottom],
  );
  const progressFillStyle = useMemo(
    () => ({ width: `${progressPct}%` as const }),
    [progressPct],
  );

  const chooseCrest = useCallback(async () => {
    const file = await pickCroppedImage('icon', 'Team Crest');
    if (!file) return;
    if (iconRef.current) cleanupPickedImage(iconRef.current);
    setIconFile(file);
  }, []);

  const removeCrest = useCallback(() => {
    if (iconRef.current) cleanupPickedImage(iconRef.current);
    setIconFile(null);
  }, []);

  const startEditPlayer = useCallback(
    (index: number) => {
      if (!roster[index]) return;
      setEditingIndex(index);
    },
    [roster],
  );

  const editingDeletedPlayer = useMemo(
    () =>
      editingIndex !== null && roster[editingIndex]
        ? isDeletedPlayer(roster[editingIndex])
        : false,
    [editingIndex, roster],
  );
  const playerValidationSchema = useMemo(
    () => buildPlayerSchema(editingDeletedPlayer),
    [editingDeletedPlayer],
  );

  const editingPlayerValues = useMemo<PlayerFormValues>(() => {
    if (editingIndex === null || !roster[editingIndex]) {
      return { name: '', digits: '', gender: 'male', role: 'player' };
    }
    const p = roster[editingIndex];
    const deleted = isDeletedPlayer(p);
    const rawDigits = deleted ? '' : p.phone.replace(/\D/g, '');
    return {
      name: p.name,
      digits: rawDigits.length > 10 ? rawDigits.slice(-10) : rawDigits,
      gender: p.gender === 'unspecified' ? 'other' : p.gender,
      role: p.role,
    };
  }, [editingIndex, roster]);

  const cancelEditPlayer = useCallback(() => {
    setEditingIndex(null);
    formikRef.current?.resetForm({
      values: { name: '', digits: '', gender: 'male', role: 'player' },
    });
  }, []);

  const removePlayer = useCallback(
    (idx: number) => {
      setRoster(prev => {
        if (idx === editingIndex) {
          setEditingIndex(null);
          formikRef.current?.resetForm();
        } else if (editingIndex !== null && idx < editingIndex) {
          setEditingIndex(editingIndex - 1);
        }
        return prev.filter((_, i) => i !== idx);
      });
    },
    [editingIndex],
  );

  const saveTeam = useCallback(async () => {
    if (isFinished) return;
    const cleanName = teamName.trim();
    if (!cleanName) {
      Alert.alert('Team name required', 'Enter your team name.');
      return;
    }
    if (!rosterLocked) {
      if (roster.length !== requiredSize) {
        Alert.alert(
          'Squad incomplete',
          `Add exactly ${requiredSize} players (currently ${roster.length}).`,
        );
        return;
      }
      if (!hasCaptain || !hasVice) {
        Alert.alert(
          'Assign leaders',
          'Select one Captain and one Vice-captain.',
        );
        return;
      }
    }
    setSaving(true);
    try {
      let savedTeam;
      if (isEditing && teamId) {
        savedTeam = await CreatorCupsApi.updateTeam(cupId, teamId, {
          name: cleanName,
          icon: existingIcon ?? cleanName.slice(0, 12),
          iconFile: iconFile ?? undefined,
          ...(rosterLocked
            ? {}
            : {
              players: roster.map(p => ({
                ...(typeof p.id === 'number' ? { id: p.id } : {}),
                name: p.name,
                phone: isDeletedPlayer(p) ? '' : p.phone,
                gender: p.gender,
                role: p.role,
              })),
            }),
        });
        patchTeamInCaches(queryClient, cupId, savedTeam);
        // Refetch in background when roster is editable so server-reassigned player IDs stay fresh.
        if (!rosterLocked) {
          queryClient.invalidateQueries({ queryKey: QueryKeys.cup(cupId) });
        }
      } else {
        const { id: newTeamId } = await CreatorCupsApi.addTeam(cupId, {
          name: cleanName,
          icon: cleanName.slice(0, 12),
          iconFile: iconFile ?? undefined,
          players: roster,
        });
        patchTeamInCaches(queryClient, cupId, {
          id: newTeamId,
          cup: cupId,
          name: cleanName,
          icon: cleanName.slice(0, 12),
        });
        // Non-blocking background sync to pick up server-assigned player IDs and uploaded icon URL.
        queryClient.invalidateQueries({ queryKey: QueryKeys.cup(cupId) });
      }
      cleanupPickedImage(iconFile);
      iconRef.current = null;
      if (isEditing) {
        Alert.alert('Team updated', `${cleanName} has been saved.`);
        navigation.goBack();
      } else {
        Alert.alert('Team added', `${cleanName} is now registered.`);
        setTeamName('');
        setIconFile(null);
        setRoster([]);
        setEditingIndex(null);
      }
    } catch (err) {
      Alert.alert('Could not save team', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }, [
    isFinished,
    teamName,
    rosterLocked,
    roster,
    requiredSize,
    hasCaptain,
    hasVice,
    isEditing,
    teamId,
    cupId,
    existingIcon,
    iconFile,
    queryClient,
    navigation,
  ]);

  const previewUri = iconFile?.uri ?? existingIcon;
  const saveTitle = isFinished
    ? 'Tournament Completed'
    : isEditing
      ? 'Save Changes'
      : roster.length === requiredSize
        ? 'Save Team'
        : `Save Team (${roster.length}/${requiredSize})`;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Minimalist Top Bar */}
      <View style={[styles.topBar, headerPadding]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={8}
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.backBtn,
            pressed && styles.backBtnPressed,
          ]}
        >
          <ArrowLeft size={scale(18)} color={Colors.indigo} strokeWidth={2.2} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {isEditing ? 'Edit Team' : 'Add Team'}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {isEditing
              ? rosterLocked
                ? 'Name & crest editable · Roster locked'
                : 'Update name, crest, or players'
              : `${savedTeams.length} saved · ${requiredSize} players per squad`}
          </Text>
        </View>
        {!isEditing ? (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate(routes.PLAYOFF_FORMAT, { cupId })
            }
            style={styles.nextChip}
          >
            <Text style={styles.nextChipText}>Playoffs</Text>
            <ChevronRight
              size={scale(13)}
              color={Colors.indigo}
              strokeWidth={2.4}
            />
          </Pressable>
        ) : null}
      </View>

      {loadingTeam ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.indigo} />
        </View>
      ) : (
        <>
          <KeyboardAwareScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bottomOffset={verticalScale(24)}
          >
            {/* Already-Registered Teams Strip (create mode only) */}
            {!isEditing && savedTeams.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.savedStrip}
              >
                {savedTeams.map(t => (
                  <View key={t.id} style={styles.savedChip}>
                    <TeamCrest
                      name={t.name}
                      size={22}
                      seed={t.id}
                      imageUri={t.icon}
                    />
                    <Text style={styles.savedChipText} numberOfLines={1}>
                      {t.name}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            ) : null}

            {/* Roster Lock Notice */}
            {isFinished ? (
              <View style={styles.lockNotice}>
                <Lock
                  size={scale(15)}
                  color={Colors.warning}
                  strokeWidth={2.4}
                />
                <Text style={styles.lockNoticeText}>
                  This tournament is finished and locked. Teams and players are
                  read-only.
                </Text>
              </View>
            ) : effectiveRosterLocked ? (
              <View style={styles.lockNotice}>
                <Lock
                  size={scale(15)}
                  color={Colors.warning}
                  strokeWidth={2.4}
                />
                <Text style={styles.lockNoticeText}>
                  A match has started. Roster details are locked — only the team
                  name and crest can be updated.
                </Text>
              </View>
            ) : null}

            {/* Team Identity Card */}
            <View style={styles.card}>
              <View style={styles.identityRow}>
                <Pressable
                  disabled={isFinished}
                  onPress={chooseCrest}
                  style={styles.crestWrap}
                  accessibilityLabel={
                    previewUri ? 'Change team crest' : 'Upload team crest'
                  }
                >
                  <TeamCrest
                    name={teamName || 'TM'}
                    size={58}
                    imageUri={previewUri}
                  />
                  <View
                    style={[
                      styles.crestBadge,
                      iconFile && styles.crestBadgeDone,
                    ]}
                  >
                    {iconFile ? (
                      <Check
                        size={scale(12)}
                        color={Colors.textInverse}
                        strokeWidth={3}
                      />
                    ) : (
                      <Camera
                        size={scale(12)}
                        color={Colors.textInverse}
                        strokeWidth={2.2}
                      />
                    )}
                  </View>
                </Pressable>

                <View style={styles.crestInfo}>
                  <View style={styles.crestTitleRow}>
                    <Text style={styles.crestTitle}>Team Crest</Text>
                    {iconFile ? (
                      <View style={styles.addedPill}>
                        <CheckCircle2
                          size={scale(11)}
                          color={Colors.success}
                          strokeWidth={2.4}
                        />
                        <Text style={styles.addedPillText}>Updated</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.crestSub} numberOfLines={1}>
                    {iconFile
                      ? iconFile.name || 'Ready to upload'
                      : 'Optional · Square emblem looks best'}
                  </Text>
                  <View style={styles.crestActions}>
                    <Pressable
                      disabled={isFinished}
                      onPress={chooseCrest}
                      style={({ pressed }) => [
                        styles.smallBtn,
                        pressed && !isFinished && styles.smallBtnPressed,
                      ]}
                    >
                      <Camera
                        size={scale(12)}
                        color={Colors.indigo}
                        strokeWidth={2.2}
                      />
                      <Text style={styles.smallBtnText}>
                        {previewUri ? 'Change' : 'Upload Crest'}
                      </Text>
                    </Pressable>
                    {iconFile ? (
                      <Pressable
                        onPress={removeCrest}
                        style={({ pressed }) => [
                          styles.removeBtn,
                          pressed && styles.smallBtnPressed,
                        ]}
                      >
                        <X
                          size={scale(12)}
                          color={Colors.wicket}
                          strokeWidth={2.4}
                        />
                        <Text style={styles.removeBtnText}>Undo</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              </View>

              <Text style={styles.label}>Team Name</Text>
              <TextInput
                editable={!isFinished}
                style={[
                  styles.input,
                  focusedField === 'team' && styles.inputFocused,
                ]}
                placeholder="Harbour Tigers"
                placeholderTextColor={Colors.textMuted}
                value={teamName}
                onChangeText={setTeamName}
                onFocus={() => setFocusedField('team')}
                onBlur={() => setFocusedField(null)}
              />
            </View>

            {/* Live Squad Progress Card */}
            <View style={styles.card}>
              <View style={styles.progressHeader}>
                <Text style={styles.cardTitle}>Squad Progress</Text>
                <Text
                  style={[
                    styles.progressCount,
                    isSquadFull && styles.progressCountDone,
                  ]}
                >
                  {roster.length} / {requiredSize} Players
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    progressFillStyle,
                    isSquadFull && styles.progressFillDone,
                  ]}
                />
              </View>
              <View style={styles.leaderRow}>
                <View
                  style={[
                    styles.leaderPill,
                    hasCaptain && styles.leaderPillDone,
                  ]}
                >
                  {hasCaptain ? (
                    <Check
                      size={scale(11)}
                      color={Colors.success}
                      strokeWidth={3}
                    />
                  ) : null}
                  <Text
                    style={[
                      styles.leaderText,
                      hasCaptain && styles.leaderTextDone,
                    ]}
                  >
                    Captain
                  </Text>
                </View>
                <View
                  style={[styles.leaderPill, hasVice && styles.leaderPillDone]}
                >
                  {hasVice ? (
                    <Check
                      size={scale(11)}
                      color={Colors.success}
                      strokeWidth={3}
                    />
                  ) : null}
                  <Text
                    style={[
                      styles.leaderText,
                      hasVice && styles.leaderTextDone,
                    ]}
                  >
                    Vice-captain
                  </Text>
                </View>
              </View>
            </View>

            {/* Add / Edit Player Formik Card */}
            {!effectiveRosterLocked ? (
              <Formik<PlayerFormValues>
                innerRef={formikRef}
                enableReinitialize
                initialValues={editingPlayerValues}
                validationSchema={playerValidationSchema}
                onSubmit={async (
                  values,
                  { resetForm, setFieldError, setSubmitting },
                ) => {
                  const existingEntry =
                    editingIndex !== null ? roster[editingIndex] : undefined;
                  const keepDeletedSlot = Boolean(
                    existingEntry &&
                    isDeletedPlayer(existingEntry) &&
                    values.digits.trim() === '',
                  );
                  const fullPhone = keepDeletedSlot
                    ? ''
                    : `+91${values.digits.trim()}`;
                  const otherPlayers =
                    editingIndex === null
                      ? roster
                      : roster.filter((_, i) => i !== editingIndex);

                  if (editingIndex === null && roster.length >= requiredSize) {
                    setFieldError(
                      'name',
                      `Squad is full (${requiredSize} players)`,
                    );
                    setSubmitting(false);
                    return;
                  }
                  if (
                    !keepDeletedSlot &&
                    otherPlayers.some(
                      p => !isDeletedPlayer(p) && p.phone === fullPhone,
                    )
                  ) {
                    setFieldError(
                      'digits',
                      'This phone number is already in the squad',
                    );
                    setSubmitting(false);
                    return;
                  }
                  if (
                    values.role !== 'player' &&
                    otherPlayers.some(p => p.role === values.role)
                  ) {
                    setFieldError(
                      'role',
                      `Squad already has a ${values.role === 'captain' ? 'Captain' : 'Vice-captain'
                      }`,
                    );
                    setSubmitting(false);
                    return;
                  }

                  const nextPlayer: RosterEntry = {
                    ...(existingEntry?.id ? { id: existingEntry.id } : {}),
                    name: values.name.trim(),
                    phone: fullPhone,
                    gender: values.gender,
                    role: values.role,
                    ...(keepDeletedSlot ? { deleted: true } : {}),
                  };

                  // When fixtures lock squad size, persist player edits in-place immediately.
                  if (
                    rosterLocked &&
                    isEditing &&
                    teamId &&
                    existingEntry?.id
                  ) {
                    try {
                      const savedPlayer = await CreatorCupsApi.updatePlayer(
                        cupId,
                        teamId,
                        existingEntry.id,
                        {
                          name: nextPlayer.name,
                          ...(nextPlayer.phone
                            ? { phone: nextPlayer.phone }
                            : {}),
                          gender: nextPlayer.gender,
                          role: nextPlayer.role,
                        },
                      );
                      setRoster(prev =>
                        prev.map((p, i) =>
                          i === editingIndex ? nextPlayer : p,
                        ),
                      );
                      setEditingIndex(null);
                      patchPlayerInCupCache(queryClient, cupId, {
                        id: savedPlayer.id,
                        team: teamId,
                        name: savedPlayer.name,
                        role: savedPlayer.role,
                      });
                      resetForm({
                        values: {
                          name: '',
                          digits: '',
                          gender: 'male',
                          role: 'player',
                        },
                      });
                    } catch (err) {
                      Alert.alert(
                        'Could not update player',
                        getErrorMessage(err),
                      );
                    } finally {
                      setSubmitting(false);
                    }
                    return;
                  }

                  if (editingIndex !== null) {
                    setRoster(prev =>
                      prev.map((p, i) => (i === editingIndex ? nextPlayer : p)),
                    );
                    setEditingIndex(null);
                  } else {
                    setRoster(prev => [...prev, nextPlayer]);
                  }
                  resetForm({
                    values: {
                      name: '',
                      digits: '',
                      gender: 'male',
                      role: 'player',
                    },
                  });
                  setSubmitting(false);
                }}
              >
                {({
                  values,
                  errors,
                  touched,
                  handleChange,
                  handleBlur,
                  setFieldValue,
                  handleSubmit,
                  isSubmitting,
                }) => (
                  <View style={styles.card}>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.cardTitle}>
                        {editingIndex !== null ? 'Edit Player' : 'Add Player'}
                      </Text>
                      {editingIndex === null && isSquadFull ? (
                        <Text style={styles.fullBadge}>Squad complete</Text>
                      ) : null}
                    </View>

                    <View style={styles.fieldBlock}>
                      <Text style={styles.label}>Player Name</Text>
                      <TextInput
                        style={[
                          styles.input,
                          focusedField === 'player' && styles.inputFocused,
                          touched.name && errors.name && styles.inputError,
                        ]}
                        placeholder="Aarav Shah"
                        placeholderTextColor={Colors.textMuted}
                        editable={!formDisabled}
                        value={values.name}
                        onChangeText={handleChange('name')}
                        onFocus={() => setFocusedField('player')}
                        onBlur={e => {
                          setFocusedField(null);
                          handleBlur('name')(e);
                        }}
                      />
                      {touched.name && errors.name ? (
                        <Text style={styles.err}>{errors.name}</Text>
                      ) : null}
                    </View>

                    <View style={styles.fieldBlock}>
                      <Text style={styles.label}>Mobile Number</Text>
                      <View
                        style={[
                          styles.phoneBox,
                          focusedField === 'phone' && styles.inputFocused,
                          touched.digits && errors.digits && styles.inputError,
                        ]}
                      >
                        <View style={styles.phonePrefix}>
                          <Text style={styles.phonePrefixText}>+91</Text>
                        </View>
                        <TextInput
                          style={styles.phoneInput}
                          placeholder="9876543210"
                          placeholderTextColor={Colors.textMuted}
                          keyboardType="number-pad"
                          maxLength={10}
                          editable={!formDisabled}
                          value={values.digits}
                          onChangeText={t =>
                            setFieldValue('digits', t.replace(/\D/g, ''))
                          }
                          onFocus={() => setFocusedField('phone')}
                          onBlur={e => {
                            setFocusedField(null);
                            handleBlur('digits')(e);
                          }}
                        />
                      </View>
                      {touched.digits && errors.digits ? (
                        <Text style={styles.err}>{errors.digits}</Text>
                      ) : editingDeletedPlayer && !values.digits ? (
                        <Text style={styles.helper}>
                          Deleted user — leave blank to keep slot, or enter a
                          new 10-digit number.
                        </Text>
                      ) : null}
                    </View>

                    <View style={styles.fieldBlock}>
                      <Text style={styles.label}>Gender</Text>
                      <View style={styles.segmentRow}>
                        {GENDERS.map(g => {
                          const active = values.gender === g.value;
                          return (
                            <Pressable
                              key={g.value}
                              disabled={formDisabled}
                              onPress={() => setFieldValue('gender', g.value)}
                              style={[
                                styles.segment,
                                active && styles.segmentActive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.segmentText,
                                  active && styles.segmentTextActive,
                                ]}
                              >
                                {g.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>

                    <View style={styles.fieldBlock}>
                      <Text style={styles.label}>Role</Text>
                      <View style={styles.segmentRow}>
                        {ROLES.map(r => {
                          const active = values.role === r.value;
                          const assigned =
                            (r.value === 'captain' && hasCaptain) ||
                            (r.value === 'vice' && hasVice);
                          return (
                            <Pressable
                              key={r.value}
                              disabled={formDisabled}
                              onPress={() => setFieldValue('role', r.value)}
                              style={[
                                styles.segment,
                                active && styles.segmentActive,
                              ]}
                            >
                              {assigned && !active ? (
                                <View style={styles.roleDot} />
                              ) : null}
                              <Text
                                style={[
                                  styles.segmentText,
                                  active && styles.segmentTextActive,
                                ]}
                              >
                                {r.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                      {errors.role ? (
                        <Text style={styles.err}>{errors.role}</Text>
                      ) : null}
                    </View>

                    <PrimaryButton
                      title={
                        editingIndex !== null
                          ? 'Update Player'
                          : isSquadFull
                            ? 'Squad Full'
                            : 'Add to Squad'
                      }
                      variant="outline"
                      loading={isSubmitting}
                      disabled={formDisabled}
                      onPress={() => handleSubmit()}
                      style={styles.addPlayerBtn}
                    />
                    {editingIndex !== null ? (
                      <Pressable
                        onPress={cancelEditPlayer}
                        style={styles.cancelEditBtn}
                      >
                        <Text style={styles.cancelEditText}>Cancel edit</Text>
                      </Pressable>
                    ) : null}
                  </View>
                )}
              </Formik>
            ) : null}

            {/* Roster List Card */}
            <View style={styles.card}>
              <View style={styles.sectionHeader}>
                <Text style={styles.cardTitle}>Team Roster</Text>
                <Text style={styles.progressCount}>
                  {roster.length}/{requiredSize}
                </Text>
              </View>
              {roster.length > 0 ? (
                roster.map((p, idx) => (
                  <RosterRow
                    key={
                      p.id
                        ? `id-${p.id}`
                        : p.phone
                          ? `phone-${p.phone}`
                          : `idx-${idx}`
                    }
                    player={p}
                    index={idx}
                    isLast={idx === roster.length - 1}
                    locked={effectiveRosterLocked}
                    editing={editingIndex === idx}
                    onEdit={startEditPlayer}
                    onRemove={removePlayer}
                  />
                ))
              ) : (
                <View style={styles.emptyRoster}>
                  <Users
                    size={scale(16)}
                    color={Colors.textMuted}
                    strokeWidth={2}
                  />
                  <Text style={styles.emptyRosterText}>
                    Players you add will appear here.
                  </Text>
                </View>
              )}
            </View>
          </KeyboardAwareScrollView>

          {/* Pinned Bottom Save Bar */}
          <View style={[styles.bottomBar, footerPadding]}>
            <PrimaryButton
              title={saveTitle}
              variant="lime"
              loading={saving}
              disabled={!canSave}
              onPress={saveTeam}
              style={styles.saveBtn}
            />
          </View>
        </>
      )}
    </View>
  );
};

export default AddTeamScreen;
