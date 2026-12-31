import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { Formik, type FormikProps } from 'formik';
import {
  AlertCircle,
  ArrowLeft,
  ArrowLeftRight,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  MapPin,
  Radio,
} from 'lucide-react-native';
import * as Yup from 'yup';
import { CreatorCupsApi } from '../../../apis/creator/cups';
import PrimaryButton from '../../../components/common/primary-button';
import SelectModal, {
  type SelectOption,
} from '../../../components/common/select-modal';
import TeamCrest from '../../../components/common/team-crest';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import { useCupDetailsQuery } from '../../../hooks/useTournamentQueries';
import { isTournamentFinished } from '../../../constants/Tournament';
import type { PlayoffFormat } from '../../../types/api';
import { extractYouTubeId } from '../../../utils/cricket';
import { getErrorMessage } from '../../../utils/error';
import {
  patchCupMetaInCaches,
  upsertFixtureInCaches,
} from '../../../utils/queryCache';

import styles from './styles';
import type { MatchupHeroProps, Props } from './interfaces';
import routes from '../../../routes';

function minTeamsForFormat(format?: PlayoffFormat): number {
  if (format === 'top3') return 3;
  if (format === 'custom') return 2;
  return 4;
}

function getDefaultMatchDate(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(16, 0, 0, 0);
  return d;
}

function formatDateLabel(d: Date): string {
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function formatTimeLabel(d: Date): string {
  return d.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function mergeDatePart(base: Date, picked: Date): Date {
  const next = new Date(base);
  next.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
  next.setSeconds(0, 0);
  return next;
}

function mergeTimePart(base: Date, picked: Date): Date {
  const next = new Date(base);
  next.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
  return next;
}

const fixtureSchema = Yup.object({
  teamA: Yup.number().integer().positive().required('Select Team A'),
  teamB: Yup.number()
    .integer()
    .positive()
    .required('Select Team B')
    .test('distinct', 'Choose two different teams', function (val) {
      return val !== this.parent.teamA;
    }),
  scheduledAt: Yup.date()
    .required('Select date & time')
    .test('future', 'Choose a future date and time', val => {
      if (!val || Number.isNaN(val.getTime())) return false;
      return val.getTime() >= Date.now() - 60_000;
    }),
  venue: Yup.string().trim().max(100, 'Venue must be 100 characters or fewer'),
  video: Yup.string()
    .trim()
    .test('youtube', 'Enter a valid HTTPS YouTube link', val => {
      if (!val) return true;
      return Boolean(extractYouTubeId(val));
    }),
});

const MatchupHero = memo(
  ({
    teamA,
    teamB,
    cupName,
    onPickA,
    onPickB,
    onSwap,
    canSwap,
  }: MatchupHeroProps) => (
    <View style={styles.heroCard}>
      <View style={styles.heroHeader}>
        <Text style={styles.heroEyebrow}>MATCHUP</Text>
        {cupName ? (
          <View style={styles.heroCupBadge}>
            <Text style={styles.heroCupText} numberOfLines={1}>
              {cupName}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.vsRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Select Team A"
          onPress={onPickA}
          style={({ pressed }) => [
            styles.teamSlot,
            pressed && styles.teamSlotPressed,
          ]}
        >
          <TeamCrest
            name={teamA?.name ?? 'A'}
            size={56}
            seed={teamA?.id ?? 1}
            imageUri={teamA?.icon}
          />
          <Text style={styles.teamSlotName} numberOfLines={1}>
            {teamA?.name ?? 'Select Team'}
          </Text>
          <Text style={styles.teamSlotHint}>Tap to change</Text>
        </Pressable>

        <View style={styles.swapCenter}>
          <View style={styles.vsBadge}>
            <Text style={styles.vsText}>VS</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Swap teams"
            disabled={!canSwap}
            onPress={onSwap}
            style={[styles.swapBtn, !canSwap && styles.swapBtnDisabled]}
          >
            <ArrowLeftRight
              size={scale(11)}
              color={Colors.lime}
              strokeWidth={2.5}
            />
            <Text style={styles.swapText}>Swap</Text>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Select Team B"
          onPress={onPickB}
          style={({ pressed }) => [
            styles.teamSlot,
            pressed && styles.teamSlotPressed,
          ]}
        >
          <TeamCrest
            name={teamB?.name ?? 'B'}
            size={56}
            seed={teamB?.id ?? 2}
            imageUri={teamB?.icon}
          />
          <Text style={styles.teamSlotName} numberOfLines={1}>
            {teamB?.name ?? 'Select Team'}
          </Text>
          <Text style={styles.teamSlotHint}>Tap to change</Text>
        </Pressable>
      </View>
    </View>
  ),
);

export const ScheduleMatchScreen: React.FC<Props> = ({ route, navigation }) => {
  const { cupId } = route.params;
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { data: cup } = useCupDetailsQuery(cupId);

  const [teamPicker, setTeamPicker] = useState<null | 'a' | 'b'>(null);
  const [datePickerMode, setDatePickerMode] = useState<null | 'date' | 'time'>(
    null,
  );
  const [draftDate, setDraftDate] = useState<Date>(() => getDefaultMatchDate());
  const [focusedField, setFocusedField] = useState<null | 'venue' | 'video'>(
    null,
  );
  const [initialDate] = useState<Date>(() => getDefaultMatchDate());
  const formikRef = useRef<
    FormikProps<{
      teamA: number | null;
      teamB: number | null;
      scheduledAt: Date;
      venue: string;
      video: string;
    }>
  >(null);
  const submittingRef = useRef(false);
  const seededTeamsRef = useRef(false);
  const seededVenueRef = useRef(false);

  const teams = useMemo(() => cup?.teams ?? [], [cup?.teams]);
  const fixtures = useMemo(() => cup?.fixtures ?? [], [cup?.fixtures]);

  useEffect(() => {
    const formik = formikRef.current;
    if (!formik) return;
    if (!seededTeamsRef.current && teams.length >= 2) {
      seededTeamsRef.current = true;
      if (!formik.values.teamA)
        formik.setFieldValue('teamA', teams[0].id, false);
      if (!formik.values.teamB)
        formik.setFieldValue('teamB', teams[1].id, false);
    }
  }, [teams]);

  useEffect(() => {
    const formik = formikRef.current;
    if (!formik) return;
    if (!seededVenueRef.current && cup?.venue && !formik.values.venue) {
      seededVenueRef.current = true;
      formik.setFieldValue('venue', cup.venue, false);
    }
  }, [cup?.venue]);
  const isFinished = isTournamentFinished(cup);
  const minRequiredTeams = minTeamsForFormat(cup?.format);
  const needsMoreTeams = Boolean(cup && teams.length < minRequiredTeams);

  const teamOptions = useMemo<SelectOption<number>[]>(
    () => teams.map(t => ({ label: t.name, value: t.id })),
    [teams],
  );
  const teamMap = useMemo(() => new Map(teams.map(t => [t.id, t])), [teams]);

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
  const modalPadding = useMemo(
    () => ({
      paddingBottom: Math.max(
        insets.bottom + verticalScale(12),
        verticalScale(20),
      ),
    }),
    [insets.bottom],
  );

  const openPicker = useCallback((mode: 'date' | 'time', current: Date) => {
    setDraftDate(new Date(current));
    setDatePickerMode(mode);
  }, []);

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
            Schedule Match
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {cup?.name ?? 'Create fixture'}
          </Text>
        </View>
        <View style={styles.fixtureCountPill}>
          <Text style={styles.fixtureCountText}>
            {fixtures.length} scheduled
          </Text>
        </View>
      </View>

      <Formik
        innerRef={formikRef}
        initialValues={{
          teamA: teams[0]?.id ?? null,
          teamB: teams[1]?.id ?? null,
          scheduledAt: initialDate,
          venue: cup?.venue ?? '',
          video: '',
        }}
        validationSchema={fixtureSchema}
        onSubmit={async (values, { setSubmitting }) => {
          if (submittingRef.current || needsMoreTeams || isFinished) return;
          submittingRef.current = true;
          const teamAName = teamMap.get(values.teamA!)?.name ?? 'Team A';
          const teamBName = teamMap.get(values.teamB!)?.name ?? 'Team B';
          try {
            const venue = values.venue.trim() || cup?.venue || '';
            const timeIso = values.scheduledAt.toISOString();
            const videoVal = values.video.trim() || null;
            const { id: matchId } = await CreatorCupsApi.scheduleFixture(
              cupId,
              {
                a: values.teamA!,
                b: values.teamB!,
                time: timeIso,
                venue,
                ...(videoVal ? { video: videoVal } : {}),
              },
            );
            // Publish draft tournament automatically on its first fixture.
            if (cup?.status === 'draft') {
              const updatedCup = await CreatorCupsApi.updateCup(cupId, {
                status: 'published',
              });
              patchCupMetaInCaches(queryClient, updatedCup);
            }
            upsertFixtureInCaches(
              queryClient,
              cupId,
              {
                id: matchId,
                cup: cupId,
                stage: 'league',
                bracketLabel: 'League',
                a: values.teamA!,
                b: values.teamB!,
                time: timeIso,
                venue,
                video: videoVal,
                status: 'scheduled',
                revision: 0,
              },
              { cupName: cup?.name, teamAName, teamBName },
            );
            Alert.alert('Fixture Published', `${teamAName} vs ${teamBName}`, [
              { text: 'Schedule Another', style: 'cancel' },
              {
                text: 'Start Match',
                onPress: () =>
                  navigation.navigate(routes.TOSS, { matchId, cupId }),
              },
            ]);
          } catch (err) {
            Alert.alert('Could not schedule match', getErrorMessage(err));
          } finally {
            submittingRef.current = false;
            setSubmitting(false);
          }
        }}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          handleBlur,
          setFieldValue,
          setFieldTouched,
          handleSubmit,
          isSubmitting,
        }) => {
          const selectedA = values.teamA
            ? teamMap.get(values.teamA)
            : undefined;
          const selectedB = values.teamB
            ? teamMap.get(values.teamB)
            : undefined;

          // Client-side duplicate & time-collision detection against loaded fixtures.
          const duplicateFixture =
            values.teamA && values.teamB && values.teamA !== values.teamB
              ? fixtures.some(
                f =>
                  f.stage === 'league' &&
                  ((f.a === values.teamA && f.b === values.teamB) ||
                    (f.a === values.teamB && f.b === values.teamA)),
              )
              : false;

          const timeCollision =
            values.teamA && values.teamB
              ? fixtures.some(f => {
                if (!f.time) return false;
                const diff = Math.abs(
                  new Date(f.time).getTime() - values.scheduledAt.getTime(),
                );
                if (diff >= 60_000) return false;
                return (
                  f.a === values.teamA ||
                  f.b === values.teamA ||
                  f.a === values.teamB ||
                  f.b === values.teamB
                );
              })
              : false;

          const hasValidYouTube =
            Boolean(values.video.trim()) &&
            Boolean(extractYouTubeId(values.video.trim()));
          const isPastDate = values.scheduledAt.getTime() < Date.now() - 60_000;
          const conflictMessage = duplicateFixture
            ? 'These two teams are already scheduled to play each other.'
            : timeCollision
              ? 'One of these teams already has a match at this time.'
              : null;

          const handleAndroidDateChange = (
            event: DateTimePickerEvent,
            picked?: Date,
          ) => {
            const currentMode = datePickerMode;
            setDatePickerMode(null);
            if (event.type !== 'set' || !picked || !currentMode) return;
            const merged =
              currentMode === 'date'
                ? mergeDatePart(values.scheduledAt, picked)
                : mergeTimePart(values.scheduledAt, picked);
            setFieldValue('scheduledAt', merged);
            setFieldTouched('scheduledAt', true, false);
          };

          const commitIosDate = () => {
            if (!datePickerMode) return;
            const merged =
              datePickerMode === 'date'
                ? mergeDatePart(values.scheduledAt, draftDate)
                : mergeTimePart(values.scheduledAt, draftDate);
            setFieldValue('scheduledAt', merged);
            setFieldTouched('scheduledAt', true, false);
            setDatePickerMode(null);
          };

          const canPublish =
            !isFinished &&
            !needsMoreTeams &&
            !duplicateFixture &&
            !timeCollision &&
            Boolean(
              values.teamA && values.teamB && values.teamA !== values.teamB,
            );

          return (
            <>
              <KeyboardAwareScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                bottomOffset={verticalScale(24)}
              >
                {isFinished ? (
                  <View style={styles.noticeCard}>
                    <Lock
                      size={scale(18)}
                      color={Colors.warning}
                      strokeWidth={2.2}
                    />
                    <View style={styles.noticeBody}>
                      <Text style={styles.noticeTitle}>
                        Tournament completed
                      </Text>
                      <Text style={styles.noticeText}>
                        This tournament is finished and locked. New matches
                        cannot be scheduled.
                      </Text>
                    </View>
                  </View>
                ) : null}

                {/* Insufficient Teams Guard */}
                {!isFinished && needsMoreTeams ? (
                  <View style={styles.noticeCard}>
                    <AlertCircle
                      size={scale(18)}
                      color={Colors.warning}
                      strokeWidth={2.2}
                    />
                    <View style={styles.noticeBody}>
                      <Text style={styles.noticeTitle}>More teams needed</Text>
                      <Text style={styles.noticeText}>
                        Add at least {minRequiredTeams} teams ({teams.length}{' '}
                        added) before scheduling matches.
                      </Text>
                    </View>
                    <Pressable
                      onPress={() =>
                        navigation.navigate(routes.ADD_TEAM, { cupId })
                      }
                      style={styles.noticeBtn}
                    >
                      <Text style={styles.noticeBtnText}>Add Teams</Text>
                    </Pressable>
                  </View>
                ) : null}

                {/* Dark Broadcast Matchup Hero */}
                <MatchupHero
                  teamA={selectedA}
                  teamB={selectedB}
                  cupName={cup?.name}
                  onPickA={() => setTeamPicker('a')}
                  onPickB={() => setTeamPicker('b')}
                  canSwap={Boolean(values.teamA && values.teamB)}
                  onSwap={() => {
                    const prevA = values.teamA;
                    setFieldValue('teamA', values.teamB);
                    setFieldValue('teamB', prevA);
                  }}
                />

                {conflictMessage ? (
                  <View style={styles.conflictPill}>
                    <AlertCircle
                      size={scale(15)}
                      color={Colors.wicket}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.conflictText}>{conflictMessage}</Text>
                  </View>
                ) : (touched.teamB && errors.teamB) ||
                  (touched.teamA && errors.teamA) ? (
                  <View style={styles.conflictPill}>
                    <AlertCircle
                      size={scale(15)}
                      color={Colors.wicket}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.conflictText}>
                      {errors.teamB || errors.teamA}
                    </Text>
                  </View>
                ) : null}

                {/* Native Date & Time Card */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Date & Time</Text>
                  <View style={styles.twoCol}>
                    <View style={styles.half}>
                      <Text style={styles.label}>Match Date</Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Choose match date"
                        onPress={() => openPicker('date', values.scheduledAt)}
                        style={({ pressed }) => [
                          styles.pickerTile,
                          pressed && styles.pickerTilePressed,
                          isPastDate && styles.pickerTileError,
                        ]}
                      >
                        <Calendar
                          size={scale(16)}
                          color={isPastDate ? Colors.wicket : Colors.indigo}
                          strokeWidth={2.2}
                        />
                        <Text style={styles.pickerValue} numberOfLines={1}>
                          {formatDateLabel(values.scheduledAt)}
                        </Text>
                      </Pressable>
                    </View>

                    <View style={styles.half}>
                      <Text style={styles.label}>Start Time</Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Choose start time"
                        onPress={() => openPicker('time', values.scheduledAt)}
                        style={({ pressed }) => [
                          styles.pickerTile,
                          pressed && styles.pickerTilePressed,
                          isPastDate && styles.pickerTileError,
                        ]}
                      >
                        <Clock
                          size={scale(16)}
                          color={isPastDate ? Colors.wicket : Colors.indigo}
                          strokeWidth={2.2}
                        />
                        <Text style={styles.pickerValue} numberOfLines={1}>
                          {formatTimeLabel(values.scheduledAt)}
                        </Text>
                      </Pressable>
                    </View>
                  </View>

                  {isPastDate || (touched.scheduledAt && errors.scheduledAt) ? (
                    <Text style={styles.err}>
                      Choose a future date and time
                    </Text>
                  ) : (
                    <Text style={styles.tzHint}>
                      Shown in your local timezone · Saved automatically in UTC
                    </Text>
                  )}
                </View>

                {/* Venue & Live Stream Card */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Venue & Broadcast</Text>

                  <View style={styles.fieldBlock}>
                    <Text style={styles.label}>Ground / Venue</Text>
                    <View
                      style={[
                        styles.inputWrap,
                        focusedField === 'venue' && styles.inputWrapFocused,
                        touched.venue && errors.venue && styles.inputWrapError,
                      ]}
                    >
                      <MapPin
                        size={scale(16)}
                        color={Colors.textMuted}
                        strokeWidth={2}
                      />
                      <TextInput
                        style={styles.textInput}
                        value={values.venue}
                        onChangeText={handleChange('venue')}
                        onFocus={() => setFocusedField('venue')}
                        onBlur={e => {
                          setFocusedField(null);
                          handleBlur('venue')(e);
                        }}
                        placeholder={cup?.venue ?? 'Marine Lines Ground'}
                        placeholderTextColor={Colors.textMuted}
                      />
                    </View>
                    {touched.venue && errors.venue ? (
                      <Text style={styles.err}>{errors.venue}</Text>
                    ) : null}
                  </View>

                  <View style={styles.fieldBlockLast}>
                    <View style={styles.labelRow}>
                      <Text style={[styles.label, styles.labelNoMargin]}>
                        YouTube Live (Optional)
                      </Text>
                      {hasValidYouTube ? (
                        <View style={styles.validTag}>
                          <CheckCircle2
                            size={scale(12)}
                            color={Colors.success}
                            strokeWidth={2.4}
                          />
                          <Text style={styles.validTagText}>Valid link</Text>
                        </View>
                      ) : null}
                    </View>
                    <View
                      style={[
                        styles.inputWrap,
                        focusedField === 'video' && styles.inputWrapFocused,
                        touched.video && errors.video && styles.inputWrapError,
                      ]}
                    >
                      <Radio
                        size={scale(16)}
                        color={
                          hasValidYouTube ? Colors.success : Colors.textMuted
                        }
                        strokeWidth={2}
                      />
                      <TextInput
                        style={styles.textInput}
                        value={values.video}
                        onChangeText={handleChange('video')}
                        onFocus={() => setFocusedField('video')}
                        onBlur={e => {
                          setFocusedField(null);
                          handleBlur('video')(e);
                        }}
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="url"
                        placeholder="https://youtube.com/live/..."
                        placeholderTextColor={Colors.textMuted}
                      />
                    </View>
                    {touched.video && errors.video ? (
                      <Text style={styles.err}>{errors.video}</Text>
                    ) : null}
                  </View>
                </View>

                {cup?.status === 'draft' ? (
                  <View style={styles.draftHint}>
                    <Info
                      size={scale(14)}
                      color={Colors.indigo}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.draftHintText}>
                      Publishing this first fixture automatically publishes{' '}
                      {cup.name} to viewers.
                    </Text>
                  </View>
                ) : null}
              </KeyboardAwareScrollView>

              {/* Pinned Bottom Publish Bar */}
              <View style={[styles.bottomBar, footerPadding]}>
                <PrimaryButton
                  title={isFinished ? 'Tournament Completed' : 'Publish Fixture'}
                  variant="lime"
                  loading={isSubmitting}
                  disabled={!canPublish}
                  onPress={() => handleSubmit()}
                  style={styles.cta}
                />
              </View>

              {/* Team Pickers */}
              <SelectModal
                visible={teamPicker === 'a'}
                title="Select Team A"
                options={teamOptions}
                selectedValue={values.teamA}
                onSelect={id => {
                  setFieldValue('teamA', id);
                  setFieldTouched('teamA', true, false);
                }}
                onClose={() => setTeamPicker(null)}
              />
              <SelectModal
                visible={teamPicker === 'b'}
                title="Select Team B"
                options={teamOptions}
                selectedValue={values.teamB}
                onSelect={id => {
                  setFieldValue('teamB', id);
                  setFieldTouched('teamB', true, false);
                }}
                onClose={() => setTeamPicker(null)}
              />

              {/* Native Date/Time Picker: Android Dialog */}
              {Platform.OS === 'android' && datePickerMode ? (
                <DateTimePicker
                  value={values.scheduledAt}
                  mode={datePickerMode}
                  display="default"
                  minimumDate={
                    datePickerMode === 'date' ? new Date() : undefined
                  }
                  onChange={handleAndroidDateChange}
                />
              ) : null}

              {/* Native Date/Time Picker: iOS Bottom Sheet */}
              {Platform.OS === 'ios' ? (
                <Modal
                  visible={datePickerMode !== null}
                  transparent
                  animationType="slide"
                  onRequestClose={() => setDatePickerMode(null)}
                >
                  <Pressable
                    style={styles.modalBackdrop}
                    onPress={() => setDatePickerMode(null)}
                  >
                    <Pressable
                      style={[styles.modalSheet, modalPadding]}
                      onPress={() => { }}
                    >
                      <View style={styles.modalHeader}>
                        <Pressable
                          hitSlop={8}
                          onPress={() => setDatePickerMode(null)}
                          style={styles.modalAction}
                        >
                          <Text style={styles.modalCancel}>Cancel</Text>
                        </Pressable>
                        <Text style={styles.modalTitle}>
                          {datePickerMode === 'date'
                            ? 'Select Date'
                            : 'Select Time'}
                        </Text>
                        <Pressable
                          hitSlop={8}
                          onPress={commitIosDate}
                          style={styles.modalAction}
                        >
                          <Text style={styles.modalDone}>Done</Text>
                        </Pressable>
                      </View>
                      {datePickerMode ? (
                        <DateTimePicker
                          value={draftDate}
                          mode={datePickerMode}
                          display="spinner"
                          minimumDate={
                            datePickerMode === 'date' ? new Date() : undefined
                          }
                          textColor={Colors.textPrimary}
                          onChange={(_e, picked) => {
                            if (picked) setDraftDate(picked);
                          }}
                        />
                      ) : null}
                    </Pressable>
                  </Pressable>
                </Modal>
              ) : null}
            </>
          );
        }}
      </Formik>
    </View>
  );
};

export default ScheduleMatchScreen;
