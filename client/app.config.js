module.exports = ({ config }) => {
  const iosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME;
  const plugins = [
    ...(config.plugins || []),
    'expo-dev-client',
    'expo-secure-store'
  ];

  if (iosUrlScheme) {
    plugins.push([
      'react-native-nitro-google-signin',
      { iosUrlScheme }
    ]);
  }

  return {
    ...config,
    plugins
  };
};
