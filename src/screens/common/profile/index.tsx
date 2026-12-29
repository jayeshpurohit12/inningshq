import React, { memo, useMemo } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Formik } from 'formik';
import {
  AlertTriangle,
  Camera,
  ChevronRight,
  Eye,
  LogOut,
  Pencil,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
  Trophy,
  X,
} from 'lucide-react-native';
import * as Yup from 'yup';
import PrimaryButton from '../../../components/common/primary-button';
import TeamCrest from '../../../components/common/team-crest';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import type { PlayoffFormat } from '../../../types/api';
import { getErrorMessage } from '../../../utils/error';

import styles from './styles';
import ProfileSkeleton from './skeleton/ProfileSkeleton';
import { useProfileScreen } from './hooks';
import type { CupPreviewRowProps, SettingsRowProps } from './interfaces';

const FORMAT_LABELS: Record<PlayoffFormat, string> = {
  top4: 'Top 4',
  top3: 'Top 3',
  standard: 'Standard Semis',
  custom: 'Custom',
};

const profileSchema = Yup.object({
  name: Yup.string()
    .trim()
    .max(100, 'Display name must be 100 characters or fewer'),
});

const SettingsRow = memo(
  ({
    label,
    value,
    subtitle,
    Icon,
    tone = 'default',
    loading = false,
    isLast = false,
    onPress,
  }: SettingsRowProps) => {
    const isDanger = tone === 'danger';
    const isIndigo = tone === 'indigo';
    const iconColor = isDanger
      ? Colors.wicket
      : isIndigo
      ? Colors.indigo
      : Colors.textSecondary;

    return (
      <Pressable
        accessibilityRole={onPress ? 'button' : 'text'}
        accessibilityLabel={label}
        disabled={!onPress || loading}
        onPress={onPress}
        style={({ pressed }) => [
          styles.settingsRow,
          isLast && styles.settingsRowLast,
          pressed && onPress && styles.rowPressed,
        ]}
      >
        <View
          style={[
            styles.settingsIconBox,
            isIndigo && styles.settingsIconIndigo,
            isDanger && styles.settingsIconDanger,
          ]}
        >
          {loading ? (
            <ActivityIndicator size="small" color={iconColor} />
          ) : (
            <Icon size={scale(16)} color={iconColor} strokeWidth={2.2} />
          )}
        </View>
        <View style={styles.settingsBody}>
          <Text
            style={[
              styles.settingsLabel,
              isDanger && styles.settingsLabelDanger,
            ]}
          >
            {label}
          </Text>
          {subtitle ? (
            <Text style={styles.settingsSub} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {value ? (
          <Text style={styles.settingsValue} numberOfLines={1}>
            {value}
          </Text>
        ) : onPress ? (
          <ChevronRight
            size={scale(16)}
            color={Colors.textMuted}
            strokeWidth={2.2}
          />
        ) : null}
      </Pressable>
    );
  },
);

const CupPreviewRow = memo(({ cup, isLast, onPress }: CupPreviewRowProps) => {
  const isPublished = cup.status === 'published';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${cup.name}`}
      onPress={() => onPress(cup.id)}
      style={({ pressed }) => [
        styles.cupRow,
        isLast && styles.cupRowLast,
        pressed && styles.rowPressed,
      ]}
    >
      <TeamCrest name={cup.name} size={38} seed={cup.id} imageUri={cup.logo} />
      <View style={styles.cupInfo}>
        <Text style={styles.cupName} numberOfLines={1}>
          {cup.name}
        </Text>
        <View style={styles.cupMetaRow}>
          <View
            style={[styles.cupStatusDot, isPublished && styles.cupStatusLive]}
          />
          <Text style={styles.cupMetaText}>
            {isPublished ? 'Published' : 'Draft'} · {FORMAT_LABELS[cup.format]}
          </Text>
        </View>
      </View>
      <ChevronRight
        size={scale(16)}
        color={Colors.textMuted}
        strokeWidth={2.2}
      />
    </Pressable>
  );
});

export const ProfileScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {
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
    deleteOpen,
    uploadingAvatar,
    signingOut,
    deletingAccount,
    isLoading,
    isRefetching,
    handleRefresh,
    handleChangeAvatar,
    handleSaveName,
    handleModeSwitch,
    handleOpenCup,
    handleCreateCup,
    handleSignOut,
    handleOpenDelete,
    handleCloseDelete,
    handleDeleteAccount,
  } = useProfileScreen();

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(16)),
    }),
    [insets.top],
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

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      {/* Minimalist White Top Bar */}
      <View style={[styles.topBar, headerPadding]}>
        <View>
          <Text style={styles.topTitle}>Profile</Text>
          <Text style={styles.topSub}>
            {isCreator ? 'Organizer workspace' : 'Player account'}
          </Text>
        </View>
        <View style={[styles.modePill, !isCreator && styles.modePillViewer]}>
          <View style={styles.modePillDot} />
          <Text style={styles.modePillText}>
            {isCreator ? 'Creator' : 'Viewer'}
          </Text>
        </View>
      </View>

      {isLoading ? (
        <ProfileSkeleton />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              tintColor={Colors.indigo}
            />
          }
        >
          {/* Dark Indigo Identity Hero Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroTop}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Change profile photo"
                disabled={uploadingAvatar}
                onPress={handleChangeAvatar}
                style={({ pressed }) => [
                  styles.avatarWrap,
                  pressed && styles.avatarPressed,
                ]}
              >
                <TeamCrest name={displayName} size={68} imageUri={avatarUri} />
                <View style={styles.cameraBadge}>
                  {uploadingAvatar ? (
                    <ActivityIndicator size="small" color={Colors.indigo} />
                  ) : (
                    <Camera
                      size={scale(12)}
                      color={Colors.indigo}
                      strokeWidth={2.5}
                    />
                  )}
                </View>
              </Pressable>

              <View style={styles.heroInfo}>
                <View style={styles.heroNameRow}>
                  <Text style={styles.heroName} numberOfLines={1}>
                    {displayName}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Edit display name"
                    hitSlop={8}
                    onPress={() => setEditOpen(true)}
                    style={({ pressed }) => [
                      styles.heroEditBtn,
                      pressed && styles.heroEditBtnPressed,
                    ]}
                  >
                    <Pencil
                      size={scale(13)}
                      color={Colors.lime}
                      strokeWidth={2.4}
                    />
                  </Pressable>
                </View>
                {phone ? <Text style={styles.heroPhone}>{phone}</Text> : null}
                <View style={styles.heroRoleRow}>
                  <ShieldCheck
                    size={scale(12)}
                    color={Colors.lime}
                    strokeWidth={2.4}
                  />
                  <Text style={styles.heroRoleText}>
                    {isCreator ? 'Verified Organizer' : 'Verified Player'}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.heroStats}>
              {isCreator ? (
                <>
                  <View style={styles.heroStatItem}>
                    <Text style={styles.heroStatValue}>
                      {createdCups.length}
                    </Text>
                    <Text style={styles.heroStatLabel}>Tournaments</Text>
                  </View>
                  <View style={styles.heroStatDivider} />
                  <View style={styles.heroStatItem}>
                    <Text style={[styles.heroStatValue, styles.heroStatLime]}>
                      {publishedCount}
                    </Text>
                    <Text style={styles.heroStatLabel}>Published</Text>
                  </View>
                  <View style={styles.heroStatDivider} />
                  <View style={styles.heroStatItem}>
                    <Text style={styles.heroStatValue}>{draftCount}</Text>
                    <Text style={styles.heroStatLabel}>Drafts</Text>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.heroStatItem}>
                    <Text style={styles.heroStatValue}>
                      {career?.matches ?? 0}
                    </Text>
                    <Text style={styles.heroStatLabel}>Matches</Text>
                  </View>
                  <View style={styles.heroStatDivider} />
                  <View style={styles.heroStatItem}>
                    <Text style={[styles.heroStatValue, styles.heroStatLime]}>
                      {career?.batting.runs ?? 0}
                    </Text>
                    <Text style={styles.heroStatLabel}>Runs</Text>
                  </View>
                  <View style={styles.heroStatDivider} />
                  <View style={styles.heroStatItem}>
                    <Text style={styles.heroStatValue}>
                      {career?.bowling.wickets ?? 0}
                    </Text>
                    <Text style={styles.heroStatLabel}>Wickets</Text>
                  </View>
                </>
              )}
            </View>
          </View>

          {/* Experience Switcher — only visible when user has both roles in DB */}
          {canSwitchMode ? (
            <View style={styles.sectionWrap}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>Experience</Text>
              </View>
              <View style={styles.switchCard}>
                <View style={styles.switchTrack}>
                  <Pressable
                    accessibilityRole="tab"
                    accessibilityLabel="Creator mode"
                    accessibilityState={{ selected: isCreator }}
                    onPress={() => handleModeSwitch('creator')}
                    style={[
                      styles.switchOption,
                      isCreator && styles.switchOptionActive,
                    ]}
                  >
                    <Trophy
                      size={scale(14)}
                      color={isCreator ? Colors.lime : Colors.textSecondary}
                      strokeWidth={2.3}
                    />
                    <Text
                      style={[
                        styles.switchOptionText,
                        isCreator && styles.switchOptionTextActive,
                      ]}
                    >
                      Creator
                    </Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="tab"
                    accessibilityLabel="Viewer mode"
                    accessibilityState={{ selected: !isCreator }}
                    onPress={() => handleModeSwitch('viewer')}
                    style={[
                      styles.switchOption,
                      !isCreator && styles.switchOptionActive,
                    ]}
                  >
                    <Eye
                      size={scale(14)}
                      color={!isCreator ? Colors.lime : Colors.textSecondary}
                      strokeWidth={2.3}
                    />
                    <Text
                      style={[
                        styles.switchOptionText,
                        !isCreator && styles.switchOptionTextActive,
                      ]}
                    >
                      Viewer
                    </Text>
                  </Pressable>
                </View>
                <Text style={styles.switchDesc}>
                  {isCreator
                    ? 'Organize tournaments, manage squads, schedule fixtures, and score matches live.'
                    : 'Follow your teams, watch live scoreboards, and track standings and awards.'}
                </Text>
              </View>
            </View>
          ) : null}

          {/* Creator Tournaments Quick Access */}
          {isCreator ? (
            <View style={styles.sectionWrap}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>Your Tournaments</Text>
                <Pressable hitSlop={8} onPress={handleCreateCup}>
                  <Text style={styles.sectionAction}>+ New</Text>
                </Pressable>
              </View>
              <View style={styles.card}>
                {previewCups.length > 0 ? (
                  previewCups.map((cup, idx) => (
                    <CupPreviewRow
                      key={cup.id}
                      cup={cup}
                      isLast={idx === previewCups.length - 1}
                      onPress={handleOpenCup}
                    />
                  ))
                ) : (
                  <SettingsRow
                    label="Create your first tournament"
                    subtitle="Set overs, teams, and playoff format"
                    Icon={Plus}
                    tone="indigo"
                    isLast
                    onPress={handleCreateCup}
                  />
                )}
              </View>
            </View>
          ) : null}

          {/* Career Stats */}
          {career && career.matches > 0 ? (
            <View style={styles.sectionWrap}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>Career Stats</Text>
                <Text style={styles.careerSubLabel}>
                  {career.tournaments}{' '}
                  {career.tournaments === 1 ? 'Tournament' : 'Tournaments'}
                </Text>
              </View>
              <View style={styles.statsCard}>
                <View style={styles.statsGrid}>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>{career.matches}</Text>
                    <Text style={styles.statLbl}>Matches</Text>
                  </View>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>{career.batting.runs}</Text>
                    <Text style={styles.statLbl}>Runs</Text>
                  </View>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>{career.bowling.wickets}</Text>
                    <Text style={styles.statLbl}>Wickets</Text>
                  </View>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>{career.mvp}</Text>
                    <Text style={styles.statLbl}>MVP Pts</Text>
                  </View>
                </View>

                <Text style={styles.careerGroupLabel}>Batting</Text>
                <View style={styles.statsGrid}>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>
                      {career.batting.average ?? '—'}
                    </Text>
                    <Text style={styles.statLbl}>Avg</Text>
                  </View>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>
                      {career.batting.strikeRate}
                    </Text>
                    <Text style={styles.statLbl}>SR</Text>
                  </View>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>
                      {career.batting.highest}
                      {career.batting.highestNotOut ? '*' : ''}
                    </Text>
                    <Text style={styles.statLbl}>HS</Text>
                  </View>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>
                      {career.batting.fours}/{career.batting.sixes}
                    </Text>
                    <Text style={styles.statLbl}>4s / 6s</Text>
                  </View>
                </View>
                <View style={styles.careerMetaRow}>
                  <Text style={styles.careerMetaText}>
                    {career.batting.innings ?? career.matches} Inns ·{' '}
                    {career.batting.notOuts ?? 0} NO · {career.batting.balls}{' '}
                    Balls
                    {(career.batting.boundaryRunsPct ?? 0) > 0
                      ? ` · ${career.batting.boundaryRunsPct}% bdry`
                      : ''}
                  </Text>
                  {(career.batting.hundreds ?? 0) > 0 ||
                  (career.batting.fifties ?? 0) > 0 ||
                  (career.batting.thirties ?? 0) > 0 ? (
                    <Text style={styles.careerMetaAccent}>
                      {[
                        (career.batting.hundreds ?? 0) > 0
                          ? `${career.batting.hundreds}×100`
                          : null,
                        (career.batting.fifties ?? 0) > 0
                          ? `${career.batting.fifties}×50`
                          : null,
                        (career.batting.thirties ?? 0) > 0
                          ? `${career.batting.thirties}×30`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  ) : null}
                </View>

                <Text style={styles.careerGroupLabel}>Bowling</Text>
                <View style={styles.statsGrid}>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>
                      {career.bowling.bestWickets !== undefined
                        ? `${career.bowling.bestWickets}/${career.bowling.bestRuns ?? 0}`
                        : '—'}
                    </Text>
                    <Text style={styles.statLbl}>Best</Text>
                  </View>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>{career.bowling.economy}</Text>
                    <Text style={styles.statLbl}>Econ</Text>
                  </View>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>
                      {career.bowling.wickets > 0
                        ? career.bowling.average ?? '—'
                        : '—'}
                    </Text>
                    <Text style={styles.statLbl}>Avg</Text>
                  </View>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>{career.bowling.overs}</Text>
                    <Text style={styles.statLbl}>Overs</Text>
                  </View>
                </View>
                <View style={styles.careerMetaRow}>
                  <Text style={styles.careerMetaText}>
                    {career.bowling.innings ?? 0} Inns · {career.bowling.runs}{' '}
                    Runs
                    {career.bowling.wickets > 0 &&
                    career.bowling.strikeRate !== undefined
                      ? ` · SR ${career.bowling.strikeRate}`
                      : ''}
                  </Text>
                  {(career.bowling.fiveWickets ?? 0) > 0 ||
                  (career.bowling.threeWickets ?? 0) > 0 ? (
                    <Text style={styles.careerMetaAccent}>
                      {[
                        (career.bowling.fiveWickets ?? 0) > 0
                          ? `${career.bowling.fiveWickets}×5W`
                          : null,
                        (career.bowling.threeWickets ?? 0) > 0
                          ? `${career.bowling.threeWickets}×3W`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  ) : null}
                </View>

                <Text style={styles.careerGroupLabel}>Fielding</Text>
                <View style={styles.statsGrid}>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>
                      {career.fielding.catches ?? 0}
                    </Text>
                    <Text style={styles.statLbl}>Catches</Text>
                  </View>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>
                      {career.fielding.runOuts ?? 0}
                    </Text>
                    <Text style={styles.statLbl}>Run Outs</Text>
                  </View>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>
                      {career.fielding.stumpings ?? 0}
                    </Text>
                    <Text style={styles.statLbl}>Stumpings</Text>
                  </View>
                  <View style={styles.statTile}>
                    <Text style={styles.statVal}>
                      {career.fielding.dismissals}
                    </Text>
                    <Text style={styles.statLbl}>Total</Text>
                  </View>
                </View>
              </View>
            </View>
          ) : null}

          {/* Account Settings */}
          <View style={styles.sectionWrap}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>Account</Text>
            </View>
            <View style={styles.card}>
              <SettingsRow
                label="Edit Display Name"
                subtitle={me?.profile?.name || 'Add your name'}
                Icon={Pencil}
                tone="indigo"
                onPress={() => setEditOpen(true)}
              />
              <SettingsRow
                label="Profile Photo"
                subtitle={avatarUri ? 'Tap to replace photo' : 'Upload a photo'}
                Icon={Camera}
                tone="indigo"
                loading={uploadingAvatar}
                onPress={handleChangeAvatar}
              />
              <SettingsRow
                label="Mobile Number"
                subtitle="Verified via OTP"
                value={phone ?? '—'}
                Icon={Phone}
                isLast
              />
            </View>
          </View>

          {/* Session */}
          <View style={styles.card}>
            <SettingsRow
              label="Sign Out"
              subtitle="End your session on this device"
              Icon={LogOut}
              tone="danger"
              loading={signingOut}
              onPress={handleSignOut}
            />
            <SettingsRow
              label="Delete Account"
              subtitle="Permanently remove your profile & sessions"
              Icon={Trash2}
              tone="danger"
              loading={deletingAccount}
              isLast
              onPress={handleOpenDelete}
            />
          </View>

          <Text style={styles.versionText}>Innings HQ</Text>
        </ScrollView>
      )}

      {/* Edit Display Name Bottom Sheet */}
      <Modal
        visible={editOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setEditOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOuter}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setEditOpen(false)}
          >
            <Pressable
              style={[styles.modalSheet, modalPadding]}
              onPress={() => {}}
            >
              <View style={styles.modalHandle} />
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Edit Display Name</Text>
                  <Text style={styles.modalSub}>
                    Shown across tournaments and scoreboards
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close edit name sheet"
                  hitSlop={8}
                  onPress={() => setEditOpen(false)}
                  style={styles.closeBtn}
                >
                  <X
                    size={scale(16)}
                    color={Colors.textPrimary}
                    strokeWidth={2.4}
                  />
                </Pressable>
              </View>

              <Formik
                enableReinitialize
                initialValues={{ name: me?.profile?.name ?? '' }}
                validationSchema={profileSchema}
                onSubmit={async (values, { setSubmitting }) => {
                  try {
                    await handleSaveName(values.name);
                  } catch (err) {
                    Alert.alert('Update failed', getErrorMessage(err));
                  } finally {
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
                  handleSubmit,
                  isSubmitting,
                }) => (
                  <>
                    <Text style={styles.inputLabel}>Display Name</Text>
                    <View
                      style={[
                        styles.inputWrap,
                        touched.name && errors.name && styles.inputWrapError,
                      ]}
                    >
                      <TextInput
                        style={styles.input}
                        autoFocus
                        placeholder="Enter your name"
                        placeholderTextColor={Colors.textMuted}
                        value={values.name}
                        onChangeText={handleChange('name')}
                        onBlur={handleBlur('name')}
                        returnKeyType="done"
                        onSubmitEditing={() => handleSubmit()}
                      />
                    </View>
                    {touched.name && errors.name ? (
                      <Text style={styles.err}>{errors.name}</Text>
                    ) : null}

                    <View style={styles.modalActions}>
                      <PrimaryButton
                        title="Cancel"
                        variant="outline"
                        onPress={() => setEditOpen(false)}
                        style={styles.modalBtn}
                      />
                      <PrimaryButton
                        title="Save Name"
                        variant="lime"
                        loading={isSubmitting}
                        onPress={() => handleSubmit()}
                        style={styles.modalBtn}
                      />
                    </View>
                  </>
                )}
              </Formik>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

      {/* Delete Account Confirmation Bottom Sheet */}
      <Modal
        visible={deleteOpen}
        transparent
        animationType="slide"
        onRequestClose={handleCloseDelete}
      >
        <View style={styles.modalOuter}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={handleCloseDelete}
          >
            <Pressable
              style={[styles.modalSheet, modalPadding]}
              onPress={() => {}}
            >
              <View style={styles.modalHandle} />
              <View style={styles.modalHeader}>
                <View style={styles.deleteHeaderLeft}>
                  <View style={styles.deleteHeaderIcon}>
                    <AlertTriangle
                      size={scale(18)}
                      color={Colors.wicket}
                      strokeWidth={2.4}
                    />
                  </View>
                  <View style={styles.deleteHeaderText}>
                    <Text style={styles.modalTitle}>Delete Account</Text>
                    <Text style={styles.modalSub}>
                      This action cannot be undone
                    </Text>
                  </View>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close delete account sheet"
                  disabled={deletingAccount}
                  hitSlop={8}
                  onPress={handleCloseDelete}
                  style={styles.closeBtn}
                >
                  <X
                    size={scale(16)}
                    color={Colors.textPrimary}
                    strokeWidth={2.4}
                  />
                </Pressable>
              </View>

              <View style={styles.deleteWarningBox}>
                <Text style={styles.deleteWarningLead}>
                  Before you continue, here is what happens:
                </Text>
                <View style={styles.deleteBulletRow}>
                  <View style={styles.deleteBulletDot} />
                  <Text style={styles.deleteBulletText}>
                    Your profile, photo, and active sessions are deleted.
                  </Text>
                </View>
                <View style={styles.deleteBulletRow}>
                  <View style={styles.deleteBulletDot} />
                  <Text style={styles.deleteBulletText}>
                    Past match scorecards are kept without your phone link.
                  </Text>
                </View>
                <View style={styles.deleteBulletRow}>
                  <View style={styles.deleteBulletDot} />
                  <Text style={styles.deleteBulletText}>
                    This cannot be undone.
                  </Text>
                </View>
              </View>

              <View style={styles.modalActions}>
                <PrimaryButton
                  title="Cancel"
                  variant="outline"
                  disabled={deletingAccount}
                  onPress={handleCloseDelete}
                  style={styles.modalBtn}
                />
                <PrimaryButton
                  title="Delete My Account"
                  variant="danger"
                  loading={deletingAccount}
                  onPress={handleDeleteAccount}
                  style={styles.modalBtn}
                />
              </View>
            </Pressable>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
};

export default ProfileScreen;
