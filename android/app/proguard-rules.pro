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

# ==============================================================================
# 3. Fresco animated GIF (splash screen animation)
# Loaded reflectively by Fresco's AnimatedFactoryProvider and via JNI in libgifimage.so
# ==============================================================================
-keep class com.facebook.animated.gif.** { *; }
-keep class com.facebook.fresco.animation.** { *; }
-keep class com.facebook.imagepipeline.animated.** { *; }
-keepclassmembers class * {
    @com.facebook.common.internal.DoNotStrip *;
}
