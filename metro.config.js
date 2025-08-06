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

module.exports = mergeConfig(defaultConfig, {});
