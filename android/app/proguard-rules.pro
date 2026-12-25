# ==============================================================================
# 1. react-native-config
# BuildConfig is accessed dynamically by React Native Config.
# ==============================================================================
-keep class com.inningshq.BuildConfig { *; }

# ==============================================================================
# 2. RootEncoder (RTMPS broadcaster) + InningsHQ LiveStream native module
# ==============================================================================
-keep class com.pedro.** { *; }
-dontwarn com.pedro.**
-keep class com.inningshq.livestream.** { *; }
