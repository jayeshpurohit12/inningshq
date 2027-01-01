import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { OtpInput } from 'react-native-otp-entry';
import { AuthApi, shouldReuseOtpIdempotencyKey } from '../src/apis/auth';
import { ApiError } from '../src/utils/error';
import OtpScreen from '../src/screens/auth/otp';
import {
  formatIndianPhone,
  indianPhoneSchema,
  normalizeIndianPhoneDigits,
  otpCodeSchema,
  stripPhoneDigits,
  toIndianE164,
} from '../src/utils/phone';

jest.mock('../src/apis/auth', () => {
  const actual = jest.requireActual('../src/apis/auth');
  return {
    ...actual,
    AuthApi: {
      verifyOtp: jest.fn(),
      requestOtp: jest.fn(),
    },
  };
});

const mockSignIn = jest.fn();
jest.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({ signIn: mockSignIn }),
  useAuthActions: () => ({ signIn: mockSignIn }),
}));

describe('OtpScreen auto-submit', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('submits the fresh 6-digit code in onFilled without showing a stale validation error', async () => {
    const verifyOtp = AuthApi.verifyOtp as jest.MockedFunction<
      typeof AuthApi.verifyOtp
    >;
    verifyOtp.mockResolvedValueOnce({
      token: 'acc',
      refreshToken: 'ref',
      expiresIn: 900,
      refreshExpiresIn: 2_592_000,
    });

    const navigation = { goBack: jest.fn() } as any;
    const route = { params: { phone: '+919000000000' } } as any;

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <OtpScreen navigation={navigation} route={route} />,
      );
    });

    const otpInput = renderer.root.findByType(OtpInput);
    expect(otpInput.props.type).toBe('numeric');
    expect(otpInput.props.textInputProps).toMatchObject({
      textContentType: 'oneTimeCode',
      autoComplete: 'sms-otp',
    });
    const initialText = JSON.stringify(renderer.toJSON());
    expect(initialText).toContain('SMS');
    expect(initialText).not.toContain('WhatsApp');

    await ReactTestRenderer.act(async () => {
      otpInput.props.onTextChange('123456');
      otpInput.props.onFilled('123456');
    });

    expect(verifyOtp).toHaveBeenCalledTimes(1);
    expect(verifyOtp).toHaveBeenCalledWith('+919000000000', '123456');
    expect(mockSignIn).toHaveBeenCalledTimes(1);

    const renderedText = JSON.stringify(renderer.toJSON());
    expect(renderedText).not.toContain('Enter the 6-digit verification code');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('guards resend against double taps and syncs cooldownSeconds from backend', async () => {
    const requestOtp = AuthApi.requestOtp as jest.MockedFunction<
      typeof AuthApi.requestOtp
    >;
    let resolveResend!: (val: {
      expiresIn: number;
      cooldownSeconds: number;
    }) => void;
    requestOtp.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolveResend = resolve;
        }),
    );

    const navigation = { goBack: jest.fn() } as any;
    const route = { params: { phone: '+919000000000' } } as any;

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <OtpScreen navigation={navigation} route={route} />,
      );
    });

    // Advance past initial 60s cooldown
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(60_000);
    });

    const resendBtn = renderer.root.find(
      node =>
        node.props.accessibilityRole === 'button' &&
        node.findAll(
          child =>
            typeof child.props?.children === 'string' &&
            child.props.children === 'Resend code',
        ).length > 0,
    );

    // Trigger two rapid taps before the promise resolves
    await ReactTestRenderer.act(async () => {
      resendBtn.props.onPress();
      resendBtn.props.onPress();
    });
    expect(requestOtp).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(renderer.toJSON())).toContain('Sending…');

    await ReactTestRenderer.act(async () => {
      resolveResend({ expiresIn: 300, cooldownSeconds: 45 });
      await Promise.resolve();
    });

    const resendNoticeText = JSON.stringify(renderer.toJSON());
    expect(resendNoticeText).toContain('Resend in 0:45');
    expect(resendNoticeText).toContain(
      'A new verification code has been sent via SMS.',
    );
    expect(resendNoticeText).not.toContain('WhatsApp');
    expect(requestOtp).toHaveBeenCalledWith('+919000000000', {
      idempotencyKey: expect.stringMatching(/^[a-f0-9]{32}$/),
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  it('initializes cooldown from route params and reuses/rotates resend idempotency key correctly', async () => {
    const requestOtp = AuthApi.requestOtp as jest.MockedFunction<
      typeof AuthApi.requestOtp
    >;
    requestOtp
      .mockRejectedValueOnce(new ApiError('Request timed out.', 408))
      .mockRejectedValueOnce(
        new ApiError(
          'Your verification code is already being sent. Please wait a moment and try again.',
          409,
        ),
      )
      .mockRejectedValueOnce(
        new ApiError(
          'This request key was already used for a different verification code request.',
          409,
        ),
      )
      .mockResolvedValueOnce({ expiresIn: 300, cooldownSeconds: 60 });

    const navigation = { goBack: jest.fn() } as any;
    const route = {
      params: { phone: '+919876543210', cooldownSeconds: 30 },
    } as any;

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <OtpScreen navigation={navigation} route={route} />,
      );
    });

    expect(JSON.stringify(renderer.toJSON())).toContain('Resend in 0:30');

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(30_000);
    });

    const getResendBtn = () =>
      renderer.root.find(
        node =>
          node.props.accessibilityRole === 'button' &&
          node.findAll(
            child =>
              typeof child.props?.children === 'string' &&
              child.props.children === 'Resend code',
          ).length > 0,
      );

    // 1st attempt: 408 timeout -> keeps key
    await ReactTestRenderer.act(async () => {
      await getResendBtn().props.onPress();
    });
    const key1 = requestOtp.mock.calls[0][1]?.idempotencyKey;
    expect(key1).toMatch(/^[a-f0-9]{32}$/);

    // 2nd attempt: 409 in-progress -> reuses key1, keeps key1
    await ReactTestRenderer.act(async () => {
      await getResendBtn().props.onPress();
    });
    expect(requestOtp.mock.calls[1][1]?.idempotencyKey).toBe(key1);

    // 3rd attempt: 409 conflict -> reuses key1, then rotates/clears key1
    await ReactTestRenderer.act(async () => {
      await getResendBtn().props.onPress();
    });
    expect(requestOtp.mock.calls[2][1]?.idempotencyKey).toBe(key1);

    // 4th attempt: succeeds with a fresh key
    await ReactTestRenderer.act(async () => {
      await getResendBtn().props.onPress();
    });
    const key4 = requestOtp.mock.calls[3][1]?.idempotencyKey;
    expect(key4).toMatch(/^[a-f0-9]{32}$/);
    expect(key4).not.toBe(key1);

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});

describe('phone utilities', () => {
  it('normalizes, formats, and validates Indian phone numbers and OTP codes', () => {
    expect(stripPhoneDigits('98765 43210')).toBe('9876543210');
    expect(normalizeIndianPhoneDigits('+91 98765 43210')).toBe('9876543210');
    expect(normalizeIndianPhoneDigits('09876543210')).toBe('9876543210');
    expect(normalizeIndianPhoneDigits('919876543210')).toBe('9876543210');
    expect(normalizeIndianPhoneDigits('9876543210123')).toBe('9876543210123');
    expect(toIndianE164('98765 43210')).toBe('+919876543210');
    expect(toIndianE164('+91 98765 43210')).toBe('+919876543210');
    expect(toIndianE164('09876543210')).toBe('+919876543210');
    expect(formatIndianPhone('+919876543210')).toBe('+91 98765 43210');
    expect(formatIndianPhone('+15551234567')).toBe('+15551234567');

    // Valid Indian prefixes 6..9
    expect(indianPhoneSchema.isValidSync({ phoneNumber: '6000000000' })).toBe(
      true,
    );
    expect(indianPhoneSchema.isValidSync({ phoneNumber: '7000000000' })).toBe(
      true,
    );
    expect(indianPhoneSchema.isValidSync({ phoneNumber: '8000000000' })).toBe(
      true,
    );
    expect(indianPhoneSchema.isValidSync({ phoneNumber: '98765 43210' })).toBe(
      true,
    );
    expect(
      indianPhoneSchema.isValidSync({ phoneNumber: '+91 98765 43210' }),
    ).toBe(true);
    expect(indianPhoneSchema.isValidSync({ phoneNumber: '09876543210' })).toBe(
      true,
    );

    // Invalid prefixes 0..5, wrong length
    expect(indianPhoneSchema.isValidSync({ phoneNumber: '0987654321' })).toBe(
      false,
    );
    expect(indianPhoneSchema.isValidSync({ phoneNumber: '1234567890' })).toBe(
      false,
    );
    expect(indianPhoneSchema.isValidSync({ phoneNumber: '5123456789' })).toBe(
      false,
    );
    expect(indianPhoneSchema.isValidSync({ phoneNumber: '12345' })).toBe(false);
    expect(
      indianPhoneSchema.isValidSync({ phoneNumber: '9876543210123' }),
    ).toBe(false);

    // OTP leading zeros preserved as string
    expect(otpCodeSchema.isValidSync({ code: '000123' })).toBe(true);
    expect(otpCodeSchema.isValidSync({ code: '123456' })).toBe(true);
    expect(otpCodeSchema.isValidSync({ code: '12345' })).toBe(false);

    // Idempotency key reuse helper
    expect(shouldReuseOtpIdempotencyKey(new ApiError('offline', 0))).toBe(true);
    expect(shouldReuseOtpIdempotencyKey(new ApiError('timeout', 408))).toBe(
      true,
    );
    expect(shouldReuseOtpIdempotencyKey(new ApiError('down', 503))).toBe(true);
    expect(
      shouldReuseOtpIdempotencyKey(
        new ApiError('Your verification code is already being sent.', 409),
      ),
    ).toBe(true);
    expect(
      shouldReuseOtpIdempotencyKey(
        new ApiError('This request key was already used.', 409),
      ),
    ).toBe(false);
    expect(shouldReuseOtpIdempotencyKey(new ApiError('bad', 422))).toBe(false);
    expect(shouldReuseOtpIdempotencyKey(new ApiError('wait', 429))).toBe(false);
  });
});
