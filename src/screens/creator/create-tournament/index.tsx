import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StatusBar, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { Formik } from 'formik';
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Swords,
  X,
} from 'lucide-react-native';
import * as Yup from 'yup';
import { CreatorCupsApi } from '../../../apis/creator/cups';
import PrimaryButton from '../../../components/common/primary-button';
import SelectModal, {
  type SelectOption,
} from '../../../components/common/select-modal';
import TeamCrest from '../../../components/common/team-crest';
import PlayerPickerRow from '../../../components/creator/player-picker-row';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import { QueryKeys } from '../../../hooks/useTournamentQueries';
import { addCreatedCupToMe } from '../../../utils/queryCache';
import type { BallType } from '../../../types/api';
import { getErrorMessage } from '../../../utils/error';
import type { UploadImageFile } from '../../../utils/formData';
import {
  cleanupPickedImage,
  pickCroppedImage,
} from '../../../utils/imagePicker';

import styles from './styles';
import type { Props } from './interfaces';
import routes from '../../../routes';

const OVERS_OPTIONS: SelectOption<number>[] = [
  1, 2, 5, 6, 8, 10, 12, 15, 20,
].map(n => ({ label: `${n} overs`, value: n }));
const SIZE_OPTIONS: SelectOption<number>[] = [
  2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
].map(n => ({ label: `${n} players / team`, value: n }));
const BALL_OPTIONS: SelectOption<BallType>[] = [
  { label: 'Tennis Ball', value: 'tennis' },
  { label: 'Leather Ball', value: 'leather' },
];
const POINTS_OPTIONS: SelectOption<number>[] = [
  { label: '2 pts', value: 2 },
  { label: '3 pts', value: 3 },
  { label: '4 pts', value: 4 },
];

const schema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, 'Enter tournament name')
    .max(100, 'Name must be 100 characters or fewer')
    .required('Required'),
  venue: Yup.string()
    .trim()
    .min(2, 'Enter city / ground')
    .max(100, 'Venue must be 100 characters or fewer')
    .required('Required'),
  overs: Yup.number().integer().min(1).max(50).required(),
  size: Yup.number().integer().min(2).max(11).required(),
  ballType: Yup.mixed<BallType>().oneOf(['tennis', 'leather']).required(),
  pointsPerWin: Yup.number().integer().min(1).max(10).required(),
});

export const CreateTournamentScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [picker, setPicker] = useState<
    null | 'overs' | 'size' | 'ball' | 'points'
  >(null);
  const [focusedField, setFocusedField] = useState<null | 'name' | 'venue'>(
    null,
  );
  const [logoFile, setLogoFile] = useState<UploadImageFile | null>(null);
  const logoRef = useRef<UploadImageFile | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    logoRef.current = logoFile;
  }, [logoFile]);

  useEffect(() => {
    return () => {
      if (logoRef.current) cleanupPickedImage(logoRef.current);
    };
  }, []);

  const chooseLogo = async () => {
    const file = await pickCroppedImage('logo', 'Tournament Logo');
    if (!file) return;
    if (logoFile) cleanupPickedImage(logoFile);
    setLogoFile(file);
  };

  const removeLogo = () => {
    if (logoFile) cleanupPickedImage(logoFile);
    setLogoFile(null);
  };

  const headerPadding = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(8), verticalScale(14)),
    }),
    [insets.top],
  );
  const contentPadding = useMemo(
    () => ({
      paddingBottom: Math.max(
        insets.bottom + verticalScale(24),
        verticalScale(32),
      ),
    }),
    [insets.bottom],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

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
          <Text style={styles.headerTitle}>Create Tournament</Text>
          <Text style={styles.headerSub}>Step 1 · Basic details & rules</Text>
        </View>
      </View>

      <Formik
        initialValues={{
          name: '',
          venue: 'Mumbai',
          overs: 10,
          size: 11,
          ballType: 'tennis' as BallType,
          pointsPerWin: 2,
        }}
        validationSchema={schema}
        onSubmit={async (values, { setSubmitting }) => {
          setServerError(null);
          try {
            const { id } = await CreatorCupsApi.createCup({
              name: values.name.trim(),
              venue: values.venue.trim(),
              logoFile: logoFile ?? undefined,
              overs: values.overs,
              size: Math.max(values.size, Math.min(5, values.overs)),
              ballType: values.ballType,
              pointsPerWin: values.pointsPerWin,
              format: 'top4',
              status: 'draft',
            });
            addCreatedCupToMe(queryClient, {
              id,
              name: values.name.trim(),
              status: 'draft',
              format: 'top4',
              logo: null,
            });
            // Fetch server-generated logo URL in background only when an image was uploaded.
            if (logoFile) {
              queryClient.invalidateQueries({ queryKey: QueryKeys.me });
            }
            cleanupPickedImage(logoFile);
            logoRef.current = null;
            navigation.replace(routes.ADD_TEAM, { cupId: id });
          } catch (err) {
            setServerError(getErrorMessage(err));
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
          setFieldValue,
          handleSubmit,
          isSubmitting,
        }) => (
          <>
            <KeyboardAwareScrollView
              contentContainerStyle={[styles.content, contentPadding]}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              bottomOffset={verticalScale(24)}
            >
              <View style={styles.formCard}>
                {/* Tournament Logo Picker with Clear Preview & Added Badge */}
                <View style={styles.logoSection}>
                  <Pressable
                    onPress={chooseLogo}
                    style={styles.logoPreviewWrap}
                    accessibilityLabel={
                      logoFile
                        ? 'Change tournament logo'
                        : 'Upload tournament logo'
                    }
                  >
                    <TeamCrest
                      name={values.name || 'CUP'}
                      size={60}
                      imageUri={logoFile?.uri}
                    />
                    <View
                      style={[
                        styles.logoBadge,
                        logoFile && styles.logoBadgeDone,
                      ]}
                    >
                      {logoFile ? (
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

                  <View style={styles.logoInfo}>
                    <View style={styles.logoTitleRow}>
                      <Text style={styles.logoTitle}>Tournament Logo</Text>
                      {logoFile ? (
                        <View style={styles.uploadedPill}>
                          <CheckCircle2
                            size={scale(11)}
                            color={Colors.success}
                            strokeWidth={2.4}
                          />
                          <Text style={styles.uploadedText}>Added</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.logoSub} numberOfLines={1}>
                      {logoFile
                        ? logoFile.name || 'Ready to upload with tournament'
                        : 'Optional · Square crest looks best'}
                    </Text>
                    <View style={styles.logoActions}>
                      <Pressable
                        onPress={chooseLogo}
                        style={({ pressed }) => [
                          styles.logoBtn,
                          pressed && styles.logoBtnPressed,
                        ]}
                      >
                        <Camera
                          size={scale(13)}
                          color={Colors.indigo}
                          strokeWidth={2.2}
                        />
                        <Text style={styles.logoBtnText}>
                          {logoFile ? 'Change' : 'Upload Logo'}
                        </Text>
                      </Pressable>
                      {logoFile ? (
                        <Pressable
                          onPress={removeLogo}
                          style={({ pressed }) => [
                            styles.removeBtn,
                            pressed && styles.logoBtnPressed,
                          ]}
                        >
                          <X
                            size={scale(13)}
                            color={Colors.wicket}
                            strokeWidth={2.4}
                          />
                          <Text style={styles.removeBtnText}>Remove</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  </View>
                </View>

                <View style={styles.fieldBlock}>
                  <Text style={styles.label}>Tournament Name</Text>
                  <TextInput
                    style={[
                      styles.input,
                      focusedField === 'name' && styles.inputFocused,
                      touched.name && errors.name && styles.inputError,
                    ]}
                    placeholder="Marina Cup"
                    placeholderTextColor={Colors.textMuted}
                    value={values.name}
                    onChangeText={handleChange('name')}
                    onFocus={() => setFocusedField('name')}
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
                  <Text style={styles.label}>City / Venue</Text>
                  <TextInput
                    style={[
                      styles.input,
                      focusedField === 'venue' && styles.inputFocused,
                      touched.venue && errors.venue && styles.inputError,
                    ]}
                    placeholder="Mumbai"
                    placeholderTextColor={Colors.textMuted}
                    value={values.venue}
                    onChangeText={handleChange('venue')}
                    onFocus={() => setFocusedField('venue')}
                    onBlur={e => {
                      setFocusedField(null);
                      handleBlur('venue')(e);
                    }}
                  />
                  {touched.venue && errors.venue ? (
                    <Text style={styles.err}>{errors.venue}</Text>
                  ) : null}
                </View>

                <View style={styles.twoCol}>
                  <View style={styles.half}>
                    <PlayerPickerRow
                      label="Overs / Innings"
                      value={`${values.overs} overs`}
                      onPress={() => setPicker('overs')}
                    />
                  </View>
                  <View style={styles.half}>
                    <PlayerPickerRow
                      label="Squad Size"
                      value={`${values.size} players`}
                      onPress={() => setPicker('size')}
                    />
                  </View>
                </View>

                <View style={styles.twoCol}>
                  <View style={styles.half}>
                    <PlayerPickerRow
                      label="Ball Type"
                      value={
                        values.ballType === 'tennis' ? 'Tennis' : 'Leather'
                      }
                      onPress={() => setPicker('ball')}
                    />
                  </View>
                  <View style={styles.half}>
                    <PlayerPickerRow
                      label="Points / Win"
                      value={`${values.pointsPerWin} pts`}
                      onPress={() => setPicker('points')}
                    />
                  </View>
                </View>

                <View style={styles.tieBox}>
                  <Text style={styles.tieLbl}>Ties / Draws</Text>
                  <View style={styles.tieRight}>
                    <Swords
                      size={scale(14)}
                      color={Colors.indigo}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.tieVal}>Super Over</Text>
                  </View>
                </View>
              </View>

              {serverError ? (
                <Text style={styles.serverErr}>{serverError}</Text>
              ) : null}

              <PrimaryButton
                title="Continue to Add Teams"
                variant="lime"
                loading={isSubmitting}
                onPress={() => handleSubmit()}
                style={styles.cta}
              />
            </KeyboardAwareScrollView>

            <SelectModal
              visible={picker === 'overs'}
              title="Overs per innings"
              options={OVERS_OPTIONS}
              selectedValue={values.overs}
              onSelect={v => setFieldValue('overs', v)}
              onClose={() => setPicker(null)}
            />
            <SelectModal
              visible={picker === 'size'}
              title="Players per team"
              options={SIZE_OPTIONS}
              selectedValue={values.size}
              onSelect={v => setFieldValue('size', v)}
              onClose={() => setPicker(null)}
            />
            <SelectModal
              visible={picker === 'ball'}
              title="Ball type"
              options={BALL_OPTIONS}
              selectedValue={values.ballType}
              onSelect={v => setFieldValue('ballType', v)}
              onClose={() => setPicker(null)}
            />
            <SelectModal
              visible={picker === 'points'}
              title="Points per win"
              options={POINTS_OPTIONS}
              selectedValue={values.pointsPerWin}
              onSelect={v => setFieldValue('pointsPerWin', v)}
              onClose={() => setPicker(null)}
            />
          </>
        )}
      </Formik>
    </View>
  );
};

export default CreateTournamentScreen;
