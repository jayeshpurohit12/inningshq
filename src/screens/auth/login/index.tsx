import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, StatusBar, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PhoneInput, {
  type ICountry,
  type IPhoneInputRef,
} from 'rn-international-phone-number';
import { Formik } from 'formik';
import { AlertCircle, Lock } from 'lucide-react-native';
import PrimaryButton from '../../../components/common/primary-button';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import { useOtpRequest } from '../../../hooks/useOtpRequest';
import { getErrorMessage } from '../../../utils/error';
import {
  INDIAN_PHONE_DIGITS,
  indianPhoneSchema,
  normalizeIndianPhoneDigits,
  toIndianE164,
} from '../../../utils/phone';

import AuthStepIndicator from '../components/auth-step-indicator';
import CreatorRoleSwitch from './creator-role-switch';
import styles from './styles';
import type { Props } from './interfaces';
import routes from '../../../routes';

const ONLY_INDIA: Array<'IN'> = ['IN'];

const renderEmptyCaret = () => <View style={styles.hiddenCaret} />;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const phoneInputRef = useRef<IPhoneInputRef>(null);
  const { requestOtp, resetForPhoneChange, isMounted } = useOtpRequest();
  const [selectedCountry, setSelectedCountry] = useState<ICountry | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [becomeCreator, setBecomeCreator] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleCountryChange = useCallback((country: ICountry) => {
    // Strictly lock country selection to India (+91).
    if (country.cca2 === 'IN') {
      setSelectedCountry(country);
    }
  }, []);

  const handleToggleCreator = useCallback((next: boolean) => {
    setBecomeCreator(next);
  }, []);

  const contentInsets = useMemo(
    () => ({
      paddingTop: Math.max(insets.top + verticalScale(16), verticalScale(28)),
      paddingBottom: Math.max(
        insets.bottom + verticalScale(20),
        verticalScale(28),
      ),
    }),
    [insets.top, insets.bottom],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <KeyboardAwareScrollView
        contentContainerStyle={[styles.scrollContent, contentInsets]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bottomOffset={verticalScale(24)}
      >
        {/* Minimalist Top Bar: Brand Mark + Step Indicator */}
        <Animated.View
          entering={FadeInDown.duration(260)}
          style={styles.topBar}
        >
          <View style={styles.brandLockup}>
            <View style={styles.logoMark}>
              <View style={styles.logoSlash} />
              <View style={styles.logoSlash} />
              <View style={styles.logoSlash} />
            </View>
            <Text style={styles.brandName}>INNINGS HQ</Text>
          </View>
          <AuthStepIndicator activeStep={0} />
        </Animated.View>

        {/* Minimal Editorial Headline */}
        <Animated.View
          entering={FadeInDown.delay(60).duration(300)}
          style={styles.headerBlock}
        >
          <Text style={styles.title}>Enter your{'\n'}mobile number</Text>
          <Text style={styles.subtitle}>
            Sign in to follow live scores or run your tournament.
          </Text>
        </Animated.View>

        {/* Formik + Yup Form with Locked India PhoneInput */}
        <Formik
          initialValues={{ phoneNumber: '' }}
          validationSchema={indianPhoneSchema}
          onSubmit={async (values, { setSubmitting }) => {
            setServerError(null);
            const fullPhone = toIndianE164(values.phoneNumber);
            try {
              const result = await requestOtp(fullPhone);
              if (!result || !isMounted()) return;
              navigation.navigate(routes.OTP, {
                phone: fullPhone,
                becomeCreator,
                ...(result.cooldownSeconds !== undefined
                  ? { cooldownSeconds: result.cooldownSeconds }
                  : {}),
              });
            } catch (err) {
              if (isMounted()) setServerError(getErrorMessage(err));
            } finally {
              if (isMounted()) setSubmitting(false);
            }
          }}
        >
          {({
            values,
            errors,
            touched,
            setFieldValue,
            setFieldTouched,
            handleSubmit,
            isSubmitting,
          }) => {
            const digits = normalizeIndianPhoneDigits(values.phoneNumber);
            const isComplete = indianPhoneSchema.isValidSync({
              phoneNumber: values.phoneNumber,
            });
            const errorText =
              serverError ||
              ((touched.phoneNumber || digits.length >= INDIAN_PHONE_DIGITS) &&
              errors.phoneNumber
                ? errors.phoneNumber
                : null);

            return (
              <Animated.View
                entering={FadeInDown.delay(120).duration(320)}
                style={styles.formSection}
              >
                <Text style={styles.fieldLabel}>MOBILE NUMBER</Text>

                <Pressable
                  onPress={() => phoneInputRef.current?.focus()}
                  accessible={false}
                >
                  <PhoneInput
                    ref={phoneInputRef}
                    value={values.phoneNumber}
                    defaultCountry="IN"
                    visibleCountries={ONLY_INDIA}
                    country={selectedCountry}
                    onChangeCountry={handleCountryChange}
                    modalDisabled={true}
                    customCaret={renderEmptyCaret}
                    customMask="##### #####"
                    placeholder="98765 43210"
                    phoneInputPlaceholderTextColor={Colors.textMuted}
                    phoneInputSelectionColor={Colors.indigo}
                    theme="light"
                    keyboardType="number-pad"
                    maxLength={11}
                    autoFocus={false}
                    allowFontScaling={false}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => {
                      setIsFocused(false);
                      setFieldTouched('phoneNumber', true);
                    }}
                    onChangePhoneNumber={text => {
                      setFieldValue('phoneNumber', text);
                      if (serverError) setServerError(null);
                      resetForPhoneChange(toIndianE164(text));
                    }}
                    accessibilityLabelPhoneInput="Indian mobile number"
                    accessibilityHintPhoneInput="Enter your 10-digit mobile number"
                    accessibilityLabelCountriesButton="Country code locked to India +91"
                    phoneInputStyles={{
                      container: [
                        styles.phoneContainer,
                        isFocused && styles.phoneContainerFocused,
                        Boolean(errorText) && styles.phoneContainerError,
                      ],
                      flagContainer: styles.flagContainer,
                      flag: styles.flag,
                      divider: styles.divider,
                      callingCode: styles.callingCode,
                      input: styles.phoneInput,
                    }}
                  />
                </Pressable>

                {errorText ? (
                  <View style={styles.errorRow}>
                    <AlertCircle
                      size={scale(14)}
                      color={Colors.wicket}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.errorText}>{errorText}</Text>
                  </View>
                ) : (
                  <View style={styles.hintRow}>
                    <Lock
                      size={scale(12)}
                      color={Colors.textMuted}
                      strokeWidth={2}
                    />
                    <Text style={styles.hintText}>
                      India (+91) only · We’ll send a 6-digit OTP via SMS
                    </Text>
                  </View>
                )}

                <CreatorRoleSwitch
                  checked={becomeCreator}
                  onToggle={handleToggleCreator}
                  disabled={isSubmitting}
                />

                <View style={styles.footer}>
                  <PrimaryButton
                    title="Send OTP"
                    variant="lime"
                    loading={isSubmitting}
                    disabled={!isComplete}
                    onPress={() => handleSubmit()}
                  />
                  <Text style={styles.disclaimer}>
                    By continuing, you agree to receive a one-time SMS
                    verification code.
                  </Text>
                </View>
              </Animated.View>
            );
          }}
        </Formik>
      </KeyboardAwareScrollView>
    </View>
  );
};

export default LoginScreen;
