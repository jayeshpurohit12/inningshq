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
import { AuthApi } from '../../../apis/auth';
import PrimaryButton from '../../../components/common/primary-button';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import { getErrorMessage } from '../../../utils/error';
import {
  INDIAN_PHONE_DIGITS,
  indianPhoneSchema,
  stripPhoneDigits,
  toIndianE164,
} from '../../../utils/phone';

import CreatorRoleSwitch from './creator-role-switch';
import styles from './styles';
import type { Props } from './interfaces';
import routes from '../../../routes';

const ONLY_INDIA: Array<'IN'> = ['IN'];

const renderEmptyCaret = () => <View style={styles.hiddenCaret} />;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const phoneInputRef = useRef<IPhoneInputRef>(null);
  const requestingRef = useRef(false);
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
          <View style={styles.stepPill}>
            <View style={styles.stepDotActive} />
            <View style={styles.stepDot} />
          </View>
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
            if (requestingRef.current) return;
            requestingRef.current = true;
            setServerError(null);
            const fullPhone = toIndianE164(values.phoneNumber);
            try {
              await AuthApi.requestOtp(fullPhone);
              navigation.navigate(routes.OTP, {
                phone: fullPhone,
                becomeCreator,
              });
            } catch (err) {
              setServerError(getErrorMessage(err));
            } finally {
              requestingRef.current = false;
              setSubmitting(false);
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
            const digits = stripPhoneDigits(values.phoneNumber);
            const errorText =
              serverError ||
              (touched.phoneNumber && errors.phoneNumber
                ? errors.phoneNumber
                : null);
            const isComplete = digits.length === INDIAN_PHONE_DIGITS;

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
                      India (+91) only · We’ll send a 6-digit OTP on WhatsApp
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
                    By continuing, you agree to receive a one-time WhatsApp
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
