/* eslint-env jest */
jest.mock('react-native-gesture-handler', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    GestureHandlerRootView: ({ children, style }) =>
      React.createElement(View, { style }, children),
  };
});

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
    REQUEST_TIMEOUT_MS: '12000',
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

jest.mock('react-native-nitro-modules', () => ({}));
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
