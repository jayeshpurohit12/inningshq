import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { OtpInput } from 'react-native-otp-entry';
import { AuthApi } from '../src/apis/auth';
import OtpScreen from '../src/screens/auth/otp';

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
});
