import * as Yup from 'yup';

export const INDIA_CALLING_CODE = '+91';
export const INDIAN_PHONE_DIGITS = 10;
export const OTP_LENGTH = 6;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;

export function stripPhoneDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function normalizeIndianPhoneDigits(value: string): string {
  const digits = stripPhoneDigits(value);
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function toIndianE164(value: string): string {
  const digits = normalizeIndianPhoneDigits(value).slice(
    0,
    INDIAN_PHONE_DIGITS,
  );
  return `${INDIA_CALLING_CODE}${digits}`;
}

export function formatIndianPhone(phone: string): string {
  const digits = stripPhoneDigits(phone);
  if (digits.length === 12 && digits.startsWith('91')) {
    return `${INDIA_CALLING_CODE} ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

export const indianPhoneSchema = Yup.object({
  phoneNumber: Yup.string()
    .transform(val =>
      typeof val === 'string' ? normalizeIndianPhoneDigits(val) : '',
    )
    .matches(
      new RegExp(`^[6-9]\\d{${INDIAN_PHONE_DIGITS - 1}}$`),
      'Enter a valid 10-digit Indian mobile number',
    )
    .required('Mobile number is required'),
});

export const otpCodeSchema = Yup.object({
  code: Yup.string()
    .matches(
      new RegExp(`^\\d{${OTP_LENGTH}}$`),
      `Enter the ${OTP_LENGTH}-digit verification code`,
    )
    .required(`Enter the ${OTP_LENGTH}-digit verification code`),
});
