import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StatusBar, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Formik } from 'formik';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Pencil,
  Trophy,
} from 'lucide-react-native';
import { OtpInput } from 'react-native-otp-entry';
import { AuthApi } from '../../../apis/auth';
import PrimaryButton from '../../../components/common/primary-button';
import Colors from '../../../constants/Colors';
import { scale, verticalScale } from '../../../constants/Layout';
import { useAuthActions } from '../../../context/AuthContext';
import { getErrorMessage } from '../../../utils/error';
import {
  formatIndianPhone,
  OTP_LENGTH,
  OTP_RESEND_COOLDOWN_SECONDS,
  otpCodeSchema,
} from '../../../utils/phone';

import styles from './styles';
import type { Props } from './interfaces';

export const OtpScreen: React.FC<Props> = ({ route, navigation }) => {
  const { phone, becomeCreator } = route.params;
  const insets = useSafeAreaInsets();
  const { signIn } = useAuthActions();
  const [serverError, setServerError] = useState<string | null>(null);
  const [resentNotice, setResentNotice] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(OTP_RESEND_COOLDOWN_SECONDS);
  const mountedRef = useRef(true);
  const submittingRef = useRef(false);
  const resendingRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isCoolingDown = cooldown > 0;
  useEffect(() => {
    if (!isCoolingDown) return;
    const t = setInterval(() => {
      setCooldown(c => {
        if (c <= 1) {
          clearInterval(t);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [isCoolingDown]);

  const formattedPhone = useMemo(() => formatIndianPhone(phone), [phone]);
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

  const submitCode = async (
    otpCode: string,
    setSubmitting: (isSubmitting: boolean) => void,
  ) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setServerError(null);
    setResentNotice(false);
    try {
      const res = becomeCreator
        ? await AuthApi.verifyOtp(phone, otpCode, true)
        : await AuthApi.verifyOtp(phone, otpCode);
      if (mountedRef.current) {
        if (becomeCreator) {
          signIn(res, phone, 'creator');
        } else {
          signIn(res, phone);
        }
      }
    } catch (err) {
      if (mountedRef.current) setServerError(getErrorMessage(err));
    } finally {
      submittingRef.current = false;
      if (mountedRef.current) setSubmitting(false);
    }
  };

  const resend = async () => {
    if (cooldown > 0 || resendingRef.current) return;
    resendingRef.current = true;
    setIsResending(true);
    setServerError(null);
    setResentNotice(false);
    try {
      const res = await AuthApi.requestOtp(phone);
      if (mountedRef.current) {
        const nextCooldown =
          typeof res?.cooldownSeconds === 'number' && res.cooldownSeconds > 0
            ? Math.ceil(res.cooldownSeconds)
            : OTP_RESEND_COOLDOWN_SECONDS;
        setCooldown(nextCooldown);
        setResentNotice(true);
      }
    } catch (err) {
      if (mountedRef.current) setServerError(getErrorMessage(err));
    } finally {
      resendingRef.current = false;
      if (mountedRef.current) setIsResending(false);
    }
  };

  const formattedTimer = `0:${String(cooldown).padStart(2, '0')}`;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />

      <KeyboardAwareScrollView
        contentContainerStyle={[styles.scrollContent, contentInsets]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bottomOffset={verticalScale(24)}
      >
        {/* Minimalist Top Bar: Circular Back + Step Indicator */}
        <Animated.View
          entering={FadeInDown.duration(240)}
          style={styles.topBar}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={10}
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.backBtn,
              pressed && styles.backBtnPressed,
            ]}
          >
            <ArrowLeft
              size={scale(20)}
              color={Colors.indigo}
              strokeWidth={2.2}
            />
          </Pressable>

          <View style={styles.stepPill}>
            <View style={styles.stepDot} />
            <View style={styles.stepDotActive} />
          </View>
        </Animated.View>

        {/* Minimal Editorial Headline + Editable Phone Row */}
        <Animated.View
          entering={FadeInDown.delay(60).duration(280)}
          style={styles.headerBlock}
        >
          {becomeCreator ? (
            <View style={styles.creatorBadge}>
              <Trophy
                size={scale(13)}
                color={Colors.lime}
                strokeWidth={2.3}
              />
              <Text style={styles.creatorBadgeText}>Creator account</Text>
            </View>
          ) : null}
          <Text style={styles.title}>Verify your{'\n'}number</Text>
          <View style={styles.phoneRow}>
            <Text style={styles.subtitle}>
              Code sent on WhatsApp to {formattedPhone}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit mobile number"
              hitSlop={8}
              onPress={() => navigation.goBack()}
              style={styles.editChip}
            >
              <Pencil
                size={scale(11)}
                color={Colors.indigo}
                strokeWidth={2.4}
              />
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
          </View>
        </Animated.View>

        {/* Formik + Yup OTP Input */}
        <Formik
          initialValues={{ code: '' }}
          validationSchema={otpCodeSchema}
          validateOnChange={false}
          validateOnBlur={false}
          onSubmit={async (values, { setSubmitting }) => {
            await submitCode(values.code, setSubmitting);
          }}
        >
          {({
            values,
            errors,
            touched,
            setFieldValue,
            setFieldError,
            setFieldTouched,
            setSubmitting,
            handleSubmit,
            isSubmitting,
          }) => {
            const errorText =
              serverError || (touched.code && errors.code ? errors.code : null);

            return (
              <Animated.View
                entering={FadeInDown.delay(120).duration(300)}
                style={styles.formSection}
              >
                <Text style={styles.fieldLabel}>6-DIGIT CODE</Text>

                <View style={styles.otpWrap}>
                  <OtpInput
                    numberOfDigits={OTP_LENGTH}
                    focusColor={Colors.indigo}
                    autoFocus
                    onTextChange={val => {
                      setFieldValue('code', val, false);
                      if (errors.code) setFieldError('code', undefined);
                      if (touched.code) setFieldTouched('code', false, false);
                      if (serverError) setServerError(null);
                      if (resentNotice) setResentNotice(false);
                    }}
                    onFilled={val => {
                      setFieldValue('code', val, false);
                      if (errors.code) setFieldError('code', undefined);
                      if (touched.code) setFieldTouched('code', false, false);
                      // Pass `val` directly because Formik state updates asynchronously.
                      if (otpCodeSchema.isValidSync({ code: val })) {
                        submitCode(val, setSubmitting);
                      }
                    }}
                    theme={{
                      containerStyle: styles.otpContainer,
                      pinCodeContainerStyle: errorText
                        ? styles.boxError
                        : styles.box,
                      focusedPinCodeContainerStyle: styles.boxFocused,
                      filledPinCodeContainerStyle: styles.boxFilled,
                      pinCodeTextStyle: styles.pinText,
                    }}
                  />
                </View>

                {errorText ? (
                  <View style={styles.statusRow}>
                    <AlertCircle
                      size={scale(14)}
                      color={Colors.wicket}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.errorText}>{errorText}</Text>
                  </View>
                ) : resentNotice ? (
                  <View style={styles.statusRow}>
                    <CheckCircle2
                      size={scale(14)}
                      color={Colors.success}
                      strokeWidth={2.2}
                    />
                    <Text style={styles.successText}>
                      A new verification code has been sent on WhatsApp.
                    </Text>
                  </View>
                ) : null}

                <View style={styles.resendRow}>
                  <Text style={styles.resendHint}>Didn’t receive it?</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: cooldown > 0 || isResending }}
                    disabled={cooldown > 0 || isResending}
                    hitSlop={8}
                    onPress={resend}
                  >
                    <Text
                      style={[
                        styles.resendAction,
                        (cooldown > 0 || isResending) && styles.resendTimer,
                      ]}
                    >
                      {isResending
                        ? 'Sending…'
                        : cooldown > 0
                          ? `Resend in ${formattedTimer}`
                          : 'Resend code'}
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.footer}>
                  <PrimaryButton
                    title="Verify & Continue"
                    variant="lime"
                    loading={isSubmitting}
                    disabled={values.code.length !== OTP_LENGTH}
                    onPress={() => handleSubmit()}
                  />
                </View>
              </Animated.View>
            );
          }}
        </Formik>
      </KeyboardAwareScrollView>
    </View>
  );
};

export default OtpScreen;
