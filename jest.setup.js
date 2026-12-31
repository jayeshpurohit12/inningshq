/* eslint-env jest */
jest.mock('react-native-gesture-handler', () => {
  const React = require('react');
  const { View } = require('react-native');
  const pinchBuilder = () => {
    const chain = {
      runOnJS: () => chain,
      onBegin: () => chain,
      onUpdate: () => chain,
      onEnd: () => chain,
    };
    return chain;
  };
  return {
    GestureHandlerRootView: ({ children, style }) =>
      React.createElement(View, { style }, children),
    GestureDetector: ({ children }) => children,
    Gesture: {
      Pinch: pinchBuilder,
    },
  };
});

jest.mock('@sayem314/react-native-keep-awake', () => ({
  __esModule: true,
  default: () => null,
  useKeepAwake: jest.fn(),
  activateKeepAwake: jest.fn(),
  deactivateKeepAwake: jest.fn(),
}));

jest.mock('react-native-permissions', () => ({
  __esModule: true,
  RESULTS: {
    UNAVAILABLE: 'unavailable',
    BLOCKED: 'blocked',
    DENIED: 'denied',
    GRANTED: 'granted',
    LIMITED: 'limited',
  },
  PERMISSIONS: {
    ANDROID: {
      CAMERA: 'android.permission.CAMERA',
      RECORD_AUDIO: 'android.permission.RECORD_AUDIO',
    },
    IOS: {
      CAMERA: 'ios.permission.CAMERA',
      MICROPHONE: 'ios.permission.MICROPHONE',
    },
  },
  check: jest.fn(async () => 'granted'),
  request: jest.fn(async () => 'granted'),
  checkMultiple: jest.fn(async perms =>
    Object.fromEntries(perms.map(p => [p, 'granted'])),
  ),
  requestMultiple: jest.fn(async perms =>
    Object.fromEntries(perms.map(p => [p, 'granted'])),
  ),
  requestNotifications: jest.fn(async () => ({
    status: 'granted',
    settings: {},
  })),
  openSettings: jest.fn(() => Promise.resolve()),
}));

jest.mock('react-native-device-info', () => ({
  __esModule: true,
  default: {
    getPowerState: jest.fn(async () => ({
      batteryLevel: 0.85,
      batteryState: 'unplugged',
      lowPowerMode: false,
    })),
  },
}));

jest.mock('@react-native-community/slider', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: props => React.createElement(View, props),
  };
});

jest.mock('react-native-orientation-director', () => ({
  __esModule: true,
  Orientation: {
    unknown: 0,
    portrait: 1,
    portraitUpsideDown: 2,
    landscapeLeft: 3,
    landscapeRight: 4,
    landscape: 5,
    faceUp: 6,
    faceDown: 7,
  },
  default: {
    lockTo: jest.fn(),
    unlock: jest.fn(),
    isLocked: jest.fn(() => Promise.resolve(false)),
    getInterfaceOrientation: jest.fn(() => Promise.resolve(5)),
    getDeviceOrientation: jest.fn(() => Promise.resolve(5)),
  },
}));

jest.mock('react-native-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return ({ children, style }) =>
    React.createElement(View, { style }, children);
});

jest.mock('react-native-screens', () => {
  const React = require('react');
  const { View } = require('react-native');
  const Pass = ({ children, style }) =>
    React.createElement(View, { style }, children);
  return {
    enableScreens: jest.fn(),
    compatibilityFlags: {},
    Screen: Pass,
    ScreenContainer: Pass,
    ScreenStack: Pass,
    ScreenStackItem: Pass,
    ScreenContentWrapper: Pass,
    ScreenFooter: Pass,
    ScreenStackHeaderConfig: () => null,
    ScreenStackHeaderSubview: Pass,
    SearchBar: () => null,
    FullWindowOverlay: Pass,
  };
});

jest.mock('react-native-mmkv', () => ({
  createMMKV: () => {
    const store = new Map();
    return {
      getString: k => {
        const v = store.get(k);
        return typeof v === 'string' ? v : undefined;
      },
      getNumber: k => {
        const v = store.get(k);
        return typeof v === 'number' ? v : undefined;
      },
      getBoolean: k => {
        const v = store.get(k);
        return typeof v === 'boolean' ? v : undefined;
      },
      contains: k => store.has(k),
      set: (k, v) => store.set(k, v),
      remove: k => store.delete(k),
      getAllKeys: () => Array.from(store.keys()),
      clearAll: () => store.clear(),
    };
  },
}));

jest.mock('lucide-react-native', () => {
  const React = require('react');
  const { View } = require('react-native');
  return new Proxy(
    {},
    {
      get: (_target, prop) =>
        typeof prop === 'string'
          ? props =>
              React.createElement(View, { testID: `icon-${prop}`, ...props })
          : undefined,
    },
  );
});

jest.mock('react-native-nitro-fetch', () => ({
  fetch: jest.fn(),
}));

jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {
    APP_ENV: 'dev',
    API_BASE_URL: 'https://api.inningshq.test',
    WS_BASE_URL: 'wss://api.inningshq.test',
    OVERLAY_BASE_URL: 'https://overlay.inningshq.test',
    REQUEST_TIMEOUT_MS: '12000',
    HOT_UPDATER_SUPABASE_URL: 'https://hot-updater.inningshq.test',
    HOT_UPDATER_API_KEY: 'test-hot-updater-key',
  },
}));

jest.mock('react-native-image-crop-picker', () => ({
  __esModule: true,
  default: {
    openPicker: jest.fn(),
    openCamera: jest.fn(),
    cleanSingle: jest.fn(() => Promise.resolve()),
    clean: jest.fn(() => Promise.resolve()),
  },
}));

jest.mock('react-native-keyboard-controller', () => {
  const React = require('react');
  const { ScrollView, View } = require('react-native');
  return {
    KeyboardProvider: ({ children }) =>
      React.createElement(React.Fragment, null, children),
    KeyboardAwareScrollView: ({ children, ...props }) =>
      React.createElement(ScrollView, props, children),
    KeyboardAvoidingView: ({ children, ...props }) =>
      React.createElement(View, props, children),
    KeyboardController: {
      dismiss: jest.fn(() => Promise.resolve()),
      isVisible: jest.fn(() => false),
    },
    useKeyboardState: () => ({ isVisible: false, height: 0 }),
  };
});

jest.mock('react-native-worklets', () => ({
  __esModule: true,
  WorkletsModule: {},
  createSerializable: v => v,
  runOnUI: fn => fn,
  runOnJS: fn => fn,
}));

jest.mock('react-native-reanimated', () => {
  const { View, Text, Image, ScrollView } = require('react-native');
  const animChain = () => {
    const chain = {
      duration: () => chain,
      delay: () => chain,
      springify: () => chain,
    };
    return chain;
  };
  return {
    __esModule: true,
    default: {
      View,
      Text,
      Image,
      ScrollView,
      createAnimatedComponent: c => c,
    },
    FadeInDown: animChain(),
    Easing: {
      linear: t => t,
      quad: t => t * t,
      cubic: t => t * t * t,
      out: fn => fn,
      inOut: fn => fn,
    },
    interpolate: (value, input, output) => {
      const [inMin, inMax] = input;
      const [outMin, outMax] = output;
      const ratio =
        inMax === inMin ? 0 : Math.min(1, Math.max(0, (value - inMin) / (inMax - inMin)));
      return outMin + ratio * (outMax - outMin);
    },
    interpolateColor: (value, _input, output) =>
      value >= 0.5 ? output[output.length - 1] : output[0],
    useReducedMotion: () => false,
    useSharedValue: initial => ({ value: initial }),
    useAnimatedStyle: updater => updater(),
    withTiming: v => v,
    withSpring: v => v,
    withSequence: (...values) => values[values.length - 1],
    cancelAnimation: jest.fn(),
  };
});

jest.mock('rn-international-phone-number', () => {
  const React = require('react');
  const { Text, TextInput, View } = require('react-native');
  const PhoneInput = React.forwardRef(
    ({ value, onChangePhoneNumber, placeholder, onFocus, onBlur }, ref) => {
      React.useImperativeHandle(ref, () => ({ focus: () => {} }));
      return React.createElement(
        View,
        null,
        React.createElement(Text, null, 'IN +91'),
        React.createElement(TextInput, {
          value,
          placeholder,
          onFocus,
          onBlur,
          onChangeText: onChangePhoneNumber,
        }),
      );
    },
  );
  return {
    __esModule: true,
    default: PhoneInput,
  };
});

jest.mock('@react-native-community/datetimepicker', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: props =>
      React.createElement(View, { testID: 'date-time-picker', ...props }),
  };
});

jest.mock('react-native-pager-view', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: ({ children, style }) =>
      React.createElement(View, { style }, children),
  };
});

jest.mock('react-native-tab-view', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    TabBar: () => null,
    TabView: ({ navigationState, renderScene }) => {
      const route = navigationState.routes[navigationState.index];
      return React.createElement(
        View,
        null,
        route ? renderScene({ route }) : null,
      );
    },
  };
});

jest.mock('@react-navigation/bottom-tabs/unstable', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    createNativeBottomTabNavigator: () => ({
      Navigator: ({ children }) => {
        const first = React.Children.toArray(children)[0];
        const Comp = first?.props?.component;
        return React.createElement(
          View,
          null,
          Comp ? React.createElement(Comp) : null,
        );
      },
      Screen: () => null,
    }),
  };
});

jest.mock('@react-native-masked-view/masked-view', () => {
  const MockReact = require('react');
  const { View } = require('react-native');
  return ({ children, ...props }) =>
    MockReact.createElement(View, props, children);
});

jest.mock('react-native-skeleton-placeholder', () => {
  const MockReact = require('react');
  const { View } = require('react-native');
  const Placeholder = ({ children }) =>
    MockReact.createElement(View, { testID: 'skeleton-placeholder' }, children);
  Placeholder.Item = ({ children, ...props }) =>
    MockReact.createElement(View, props, children);
  return {
    __esModule: true,
    default: Placeholder,
  };
});

jest.mock('react-native-webview', () => {
  const MockReact = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    WebView: props =>
      MockReact.createElement(View, { testID: 'youtube-webview', ...props }),
    default: props =>
      MockReact.createElement(View, { testID: 'youtube-webview', ...props }),
  };
});

jest.mock('react-native-keychain', () => {
  const store = new Map();
  return {
    ACCESSIBLE: {
      WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'AccessibleWhenUnlockedThisDeviceOnly',
    },
    STORAGE_TYPE: {
      AES_GCM_NO_AUTH: 'KeystoreAESGCM_NoAuth',
    },
    setGenericPassword: jest.fn(async (username, password, opts) => {
      const key = opts?.service ?? 'default';
      store.set(key, { username, password, service: key });
      return { service: key, storage: 'KeystoreAESGCM_NoAuth' };
    }),
    getGenericPassword: jest.fn(async opts => {
      const key = opts?.service ?? 'default';
      return store.get(key) ?? false;
    }),
    resetGenericPassword: jest.fn(async opts => {
      const key = opts?.service ?? 'default';
      return store.delete(key);
    }),
  };
});

jest.mock('react-native-nitro-modules', () => ({}));

jest.mock('@hot-updater/react-native', () => ({
  HotUpdater: {
    init: () => ({
      checkForUpdate: jest.fn(async () => null),
      getBundleId: jest.fn(() => 'test-bundle'),
      reload: jest.fn(async () => {}),
    }),
  },
  insights: () => ({ id: 'insights' }),
  useHotUpdaterStore: selector => selector({ progress: 0 }),
}));

jest.mock('@gorhom/bottom-sheet', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: ({ children, style }) =>
      React.createElement(View, { style }, children),
    BottomSheetView: ({ children, style }) =>
      React.createElement(View, { style }, children),
  };
});
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  const inset = { top: 0, right: 0, bottom: 0, left: 0 };
  const frame = { x: 0, y: 0, width: 360, height: 640 };
  const SafeAreaInsetsContext = React.createContext(inset);
  const SafeAreaFrameContext = React.createContext(frame);
  return {
    SafeAreaInsetsContext,
    SafeAreaFrameContext,
    SafeAreaProvider: ({ children }) =>
      React.createElement(
        SafeAreaFrameContext.Provider,
        { value: frame },
        React.createElement(
          SafeAreaInsetsContext.Provider,
          { value: inset },
          children,
        ),
      ),
    SafeAreaView: ({ children, style }) =>
      React.createElement(View, { style }, children),
    useSafeAreaInsets: () => inset,
    useSafeAreaFrame: () => frame,
    initialWindowMetrics: { insets: inset, frame },
  };
});
