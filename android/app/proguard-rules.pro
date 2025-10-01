# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# 🚀 JSI Module ProGuard Rules - Prevent obfuscation of JSI classes
-keep class org.wonday.pdf.PDFJSIManager { *; }
-keep class org.wonday.pdf.PDFJSIModule { *; }
-keep class org.wonday.pdf.EnhancedPdfJSIBridge { *; }
-keep class org.wonday.pdf.RNPDFPackage { *; }

# Keep all JSI native methods
-keepclasseswithmembernames class * {
    native <methods>;
}

# Keep JSI bridge methods
-keepclassmembers class * {
    @com.facebook.react.bridge.ReactMethod <methods>;
}

# Keep React Native bridge classes
-keep class com.facebook.react.bridge.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

# Keep native library loading
-keep class com.facebook.soloader.** { *; }

# Keep JSI related classes
-keep class com.facebook.jni.** { *; }

# Prevent obfuscation of PDF JSI native methods
-keepclassmembers class org.wonday.pdf.PDFJSIManager {
    native boolean nativeIsJSIAvailable();
    native void nativeInitializeJSI(com.facebook.react.bridge.CallInvokerHolder);
    native com.facebook.react.bridge.WritableMap nativeGetJSIStats();
    native com.facebook.react.bridge.WritableMap nativeRenderPageDirect(java.lang.String, int, int, int, int);
    native com.facebook.react.bridge.WritableMap nativeGetPageMetrics(java.lang.String, int);
    native boolean nativePreloadPagesDirect(java.lang.String, int, int);
    native com.facebook.react.bridge.WritableMap nativeGetCacheMetrics();
    native boolean nativeClearCacheDirect();
    native boolean nativeOptimizeMemory(java.lang.String);
    native com.facebook.react.bridge.WritableArray nativeSearchTextDirect(java.lang.String, java.lang.String);
    native com.facebook.react.bridge.WritableMap nativeGetPerformanceMetrics(java.lang.String);
    native boolean nativeSetRenderQuality(java.lang.String, int);
}

# Keep all PDF related classes
-keep class org.wonday.pdf.** { *; }

# Keep React Native modules
-keep class * extends com.facebook.react.bridge.ReactContextBaseJavaModule { *; }
-keep class * extends com.facebook.react.ReactPackage { *; }

# Keep native library names
-keepnames class * {
    native <methods>;
}
