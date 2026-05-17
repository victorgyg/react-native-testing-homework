module.exports = {
  preset: 'jest-expo',
  watchman: false,
  moduleNameMapper: {
    '^@expo/vector-icons$': '<rootDir>/test/mocks/expoVectorIcons.js',
    '@react-native-async-storage/async-storage':
      '@react-native-async-storage/async-storage/jest/async-storage-mock',
  },
};
