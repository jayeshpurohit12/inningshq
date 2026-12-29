import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { OtpInput } from 'react-native-otp-entry';
import { AuthApi } from '../src/apis/auth';
import OtpScreen from '../src/screens/auth/otp';
import {
  formatIndianPhone,
  indianPhoneSchema,
  otpCodeSchema,
  stripPhoneDigits,
  toIndianE164,
} from '../src/utils/phone';

jest.mock('../src/apis/auth', () => ({
  AuthApi: {
    verifyOtp: jest.fn(),
    requestOtp: jest.fn(),
  },
}));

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
    let resolveResend!: (val: { expiresIn: number; cooldownSeconds: number }) => void;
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

    expect(JSON.stringify(renderer.toJSON())).toContain('Resend in 0:45');
    expect(JSON.stringify(renderer.toJSON())).toContain(
      'A new verification code has been sent on WhatsApp.',
    );

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});

describe('phone utilities', () => {
  it('normalizes, formats, and validates Indian phone numbers and OTP codes', () => {
    expect(stripPhoneDigits('98765 43210')).toBe('9876543210');
    expect(toIndianE164('98765 43210')).toBe('+919876543210');
    expect(formatIndianPhone('+919876543210')).toBe('+91 98765 43210');
    expect(formatIndianPhone('+15551234567')).toBe('+15551234567');

    expect(indianPhoneSchema.isValidSync({ phoneNumber: '98765 43210' })).toBe(
      true,
    );
    expect(indianPhoneSchema.isValidSync({ phoneNumber: '12345' })).toBe(false);
    expect(otpCodeSchema.isValidSync({ code: '123456' })).toBe(true);
    expect(otpCodeSchema.isValidSync({ code: '12345' })).toBe(false);
  });
});
