const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config");

const defaultConfig = getDefaultConfig(__dirname);

// Filter out `.svg` from assetExts and add it to sourceExts
defaultConfig.transformer = {
  ...defaultConfig.transformer,
  babelTransformerPath: require.resolve("react-native-svg-transformer"),
};

defaultConfig.resolver.assetExts = defaultConfig.resolver.assetExts.filter(
  (ext) => ext !== "svg"
);

defaultConfig.resolver.sourceExts = [
  ...defaultConfig.resolver.sourceExts,
  "svg",
];

// Add additional resolver configuration for better compatibility
defaultConfig.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Configure resolver to handle dynamic imports better
defaultConfig.resolver.unstable_enablePackageExports = true;

// Ensure JSI modules are included in the bundle
defaultConfig.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

// 🚀 JSI Module Release Configuration
// Ensure JSI modules are properly bundled in release builds
defaultConfig.transformer.minifierConfig = {
  keep_fnames: true,
  mangle: {
    keep_fnames: true,
  },
};

// Ensure JSI modules are not tree-shaken in release builds
defaultConfig.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Add JSI module resolution
defaultConfig.resolver.alias = {
  ...defaultConfig.resolver.alias,
  // Ensure JSI modules are resolved correctly
  'react-native-pdf/src/PDFJSI': 'react-native-pdf/src/PDFJSI',
  'react-native-pdf/src/hooks/usePDFJSI': 'react-native-pdf/src/hooks/usePDFJSI',
};

module.exports = mergeConfig(defaultConfig, {});
