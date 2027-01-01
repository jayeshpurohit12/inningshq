import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { TextInput } from 'react-native';
import { OtpInput } from 'react-native-otp-entry';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthApi } from '../src/apis/auth';
import * as ApiClient from '../src/apis/common/client';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import LoginScreen from '../src/screens/auth/login';
import OtpScreen from '../src/screens/auth/otp';
import routes from '../src/routes';
import { storage } from '../src/storage';

jest.mock('../src/apis/common/client', () => ({
  apiRequest: jest.fn(),
  setUnauthorizedHandler: jest.fn(),
}));

const mockSignIn = jest.fn();
const mockUseAuth = jest.fn();

jest.mock('../src/context/AuthContext', () => {
  const actual = jest.requireActual('../src/context/AuthContext');
  return {
    ...actual,
    useAuth: () => mockUseAuth(),
    useAuthActions: () => ({ signIn: mockSignIn }),
  };
});

async function flushAsync() {
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
}

describe('LoginScreen & OtpScreen Become a Creator flow', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    storage.clearAll();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('renders unchecked "Become a Creator" switch by default and navigates with becomeCreator: false', async () => {
    const requestOtpSpy = jest
      .spyOn(AuthApi, 'requestOtp')
      .mockResolvedValueOnce({ expiresIn: 300 });
    const navigation = { navigate: jest.fn() } as any;
    const route = {} as any;

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <LoginScreen navigation={navigation} route={route} />,
      );
    });

    const renderedText = JSON.stringify(renderer.toJSON());
    expect(renderedText).toContain('Become a Creator');
    expect(renderedText).toContain('SMS');
    expect(renderedText).not.toContain('WhatsApp');

    const creatorSwitch = renderer.root.find(
      node => node.props.accessibilityRole === 'switch',
    );
    expect(creatorSwitch.props.accessibilityState).toMatchObject({
      checked: false,
    });

    const phoneInput = renderer.root.findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      phoneInput.props.onChangeText('9876543210');
    });

    const sendBtn = renderer.root.find(
      node =>
        node.props.accessibilityRole === 'button' &&
        node.findAll(
          child =>
            typeof child.props?.children === 'string' &&
            child.props.children === 'Send OTP',
        ).length > 0,
    );

    await ReactTestRenderer.act(async () => {
      sendBtn.props.onPress();
      await flushAsync();
    });

    expect(requestOtpSpy).toHaveBeenCalledWith('+919876543210', {
      idempotencyKey: expect.stringMatching(/^[a-f0-9]{32}$/),
    });
    expect(navigation.navigate).toHaveBeenCalledWith(routes.OTP, {
      phone: '+919876543210',
      becomeCreator: false,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
    requestOtpSpy.mockRestore();
  });

  it('toggling "Become a Creator" on navigates to Otp with becomeCreator: true', async () => {
    const requestOtpSpy = jest
      .spyOn(AuthApi, 'requestOtp')
      .mockResolvedValueOnce({ expiresIn: 300 });
    const navigation = { navigate: jest.fn() } as any;
    const route = {} as any;

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <LoginScreen navigation={navigation} route={route} />,
      );
    });

    const creatorSwitch = renderer.root.find(
      node => node.props.accessibilityRole === 'switch',
    );

    await ReactTestRenderer.act(async () => {
      creatorSwitch.props.onPress();
    });

    const updatedSwitch = renderer.root.find(
      node => node.props.accessibilityRole === 'switch',
    );
    expect(updatedSwitch.props.accessibilityState).toMatchObject({
      checked: true,
    });

    const phoneInput = renderer.root.findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      phoneInput.props.onChangeText('9876543210');
    });

    const sendBtn = renderer.root.find(
      node =>
        node.props.accessibilityRole === 'button' &&
        node.findAll(
          child =>
            typeof child.props?.children === 'string' &&
            child.props.children === 'Send OTP',
        ).length > 0,
    );

    await ReactTestRenderer.act(async () => {
      sendBtn.props.onPress();
      await flushAsync();
    });

    expect(requestOtpSpy).toHaveBeenCalledWith('+919876543210', {
      idempotencyKey: expect.stringMatching(/^[a-f0-9]{32}$/),
    });
    expect(navigation.navigate).toHaveBeenCalledWith(routes.OTP, {
      phone: '+919876543210',
      becomeCreator: true,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
    requestOtpSpy.mockRestore();
  });

  it('OtpScreen shows "Creator account" badge, verifies with becomeCreator: true, and signs in with preferredMode "creator"', async () => {
    const verifyResponse = {
      token: 'acc-creator',
      refreshToken: 'ref-creator',
      expiresIn: 900,
      refreshExpiresIn: 2_592_000,
      roles: ['viewer' as const, 'creator' as const],
    };
    const verifyOtpSpy = jest
      .spyOn(AuthApi, 'verifyOtp')
      .mockResolvedValueOnce(verifyResponse);

    const navigation = { goBack: jest.fn() } as any;
    const route = {
      params: { phone: '+919876543210', becomeCreator: true },
    } as any;

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <OtpScreen navigation={navigation} route={route} />,
      );
    });

    expect(JSON.stringify(renderer.toJSON())).toContain('Creator account');

    const otpInput = renderer.root.findByType(OtpInput);
    await ReactTestRenderer.act(async () => {
      otpInput.props.onTextChange('654321');
      otpInput.props.onFilled('654321');
      await flushAsync();
    });

    expect(verifyOtpSpy).toHaveBeenCalledTimes(1);
    expect(verifyOtpSpy).toHaveBeenCalledWith('+919876543210', '654321', true);
    expect(mockSignIn).toHaveBeenCalledTimes(1);
    expect(mockSignIn).toHaveBeenCalledWith(
      verifyResponse,
      '+919876543210',
      'creator',
    );

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
    verifyOtpSpy.mockRestore();
  });

  it('OtpScreen omits "Creator account" badge and creator preferredMode when becomeCreator is false', async () => {
    const verifyResponse = {
      token: 'acc-viewer',
      refreshToken: 'ref-viewer',
      expiresIn: 900,
      refreshExpiresIn: 2_592_000,
      roles: ['viewer' as const],
    };
    const verifyOtpSpy = jest
      .spyOn(AuthApi, 'verifyOtp')
      .mockResolvedValueOnce(verifyResponse);

    const navigation = { goBack: jest.fn() } as any;
    const route = {
      params: { phone: '+919876543210', becomeCreator: false },
    } as any;

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <OtpScreen navigation={navigation} route={route} />,
      );
    });

    expect(JSON.stringify(renderer.toJSON())).not.toContain('Creator account');

    const otpInput = renderer.root.findByType(OtpInput);
    await ReactTestRenderer.act(async () => {
      otpInput.props.onTextChange('111222');
      otpInput.props.onFilled('111222');
      await flushAsync();
    });

    expect(verifyOtpSpy).toHaveBeenCalledTimes(1);
    expect(verifyOtpSpy).toHaveBeenCalledWith('+919876543210', '111222');
    expect(mockSignIn).toHaveBeenCalledWith(verifyResponse, '+919876543210');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
    verifyOtpSpy.mockRestore();
  });

  it('AuthApi.verifyOtp forwards becomeCreator and AuthApi.deleteAccount calls DELETE /v1/me', async () => {
    const apiRequestMock = ApiClient.apiRequest as jest.MockedFunction<
      typeof ApiClient.apiRequest
    >;
    apiRequestMock.mockResolvedValueOnce({
      token: 't',
      refreshToken: 'r',
      expiresIn: 900,
      refreshExpiresIn: 2_592_000,
      roles: ['viewer', 'creator'],
    });
    apiRequestMock.mockResolvedValueOnce(undefined);

    await AuthApi.verifyOtp('+919876543210', '123456', true);
    expect(apiRequestMock).toHaveBeenNthCalledWith(1, '/v1/auth/verify', {
      method: 'POST',
      body: { phone: '+919876543210', code: '123456', becomeCreator: true },
      auth: false,
    });

    await AuthApi.deleteAccount();
    expect(apiRequestMock).toHaveBeenNthCalledWith(2, '/v1/me', {
      method: 'DELETE',
    });

    apiRequestMock.mockResolvedValueOnce({
      expiresIn: 300,
      cooldownSeconds: 60,
    });
    await AuthApi.requestOtp('+919876543210', {
      idempotencyKey: 'a'.repeat(32),
    });
    expect(apiRequestMock).toHaveBeenNthCalledWith(3, '/v1/auth/code', {
      method: 'POST',
      body: { phone: '+919876543210' },
      headers: { 'X-Idempotency-Key': 'a'.repeat(32) },
      auth: false,
    });
  });

  it('LoginScreen disables Send OTP for invalid Indian prefixes and rotates/reuses idempotency keys', async () => {
    const requestOtpSpy = jest
      .spyOn(AuthApi, 'requestOtp')
      .mockRejectedValueOnce(new Error('network blip'))
      .mockResolvedValueOnce({ expiresIn: 300, cooldownSeconds: 45 });
    const navigation = { navigate: jest.fn() } as any;
    const route = {} as any;

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <LoginScreen navigation={navigation} route={route} />,
      );
    });

    const phoneInput = renderer.root.findByType(TextInput);
    const getSendBtn = () =>
      renderer.root.find(
        node =>
          node.props.accessibilityRole === 'button' &&
          node.findAll(
            child =>
              typeof child.props?.children === 'string' &&
              child.props.children === 'Send OTP',
          ).length > 0,
      );

    // Invalid starting digit 5 must keep Send OTP disabled
    await ReactTestRenderer.act(async () => {
      phoneInput.props.onChangeText('5123456789');
    });
    expect(getSendBtn().props.accessibilityState?.disabled).toBe(true);

    // Valid starting digit 9 enables Send OTP
    await ReactTestRenderer.act(async () => {
      phoneInput.props.onChangeText('9876543210');
    });
    expect(getSendBtn().props.accessibilityState?.disabled).toBe(false);

    // First attempt fails -> keeps key
    await ReactTestRenderer.act(async () => {
      getSendBtn().props.onPress();
      await flushAsync();
    });
    const firstKey = requestOtpSpy.mock.calls[0][1]?.idempotencyKey;
    expect(firstKey).toMatch(/^[a-f0-9]{32}$/);

    // Retry for same phone reuses exact same key and forwards cooldownSeconds
    await ReactTestRenderer.act(async () => {
      getSendBtn().props.onPress();
      await flushAsync();
    });
    expect(requestOtpSpy.mock.calls[1][1]?.idempotencyKey).toBe(firstKey);
    expect(navigation.navigate).toHaveBeenCalledWith(routes.OTP, {
      phone: '+919876543210',
      becomeCreator: false,
      cooldownSeconds: 45,
    });

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
    requestOtpSpy.mockRestore();
  });

  it('AuthContext.signIn honors preferredMode only when granted by session roles', async () => {
    const actualAuth = jest.requireActual('../src/context/AuthContext');
    let latestAuth!: ReturnType<typeof useAuth>;
    const Probe: React.FC = () => {
      latestAuth = actualAuth.useAuth();
      return null;
    };

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <QueryClientProvider client={client}>
          <AuthProvider>
            <Probe />
          </AuthProvider>
        </QueryClientProvider>,
      );
    });

    await ReactTestRenderer.act(async () => {
      latestAuth.signIn(
        {
          token: 'acc-dual',
          refreshToken: 'ref-dual',
          expiresIn: 900,
          refreshExpiresIn: 2_592_000,
          roles: ['viewer', 'creator'],
        },
        '+919876543210',
        'creator',
      );
    });
    expect(latestAuth.mode).toBe('creator');

    // Preferred mode not in granted roles falls back safely to viewer
    await ReactTestRenderer.act(async () => {
      latestAuth.signIn(
        {
          token: 'acc-viewer-only',
          refreshToken: 'ref-viewer-only',
          expiresIn: 900,
          refreshExpiresIn: 2_592_000,
          roles: ['viewer'],
        },
        '+919876543211',
        'creator',
      );
    });
    expect(latestAuth.mode).toBe('viewer');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
