
// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Allow .bin files to be loaded (required for TensorFlow.js models)
config.resolver.assetExts.push('bin');

module.exports = config;