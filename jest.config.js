module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-gesture-handler|react-native-safe-area-context|react-native-screens|react-native-svg|react-native-linear-gradient|react-native-otp-entry|react-native-mmkv|react-native-nitro-modules|lucide-react-native)/)',
  ],
};
