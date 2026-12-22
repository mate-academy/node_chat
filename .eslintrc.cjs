module.exports = {
  extends: '@mate-academy/eslint-config',
  env: {
    jest: true,
  },
  rules: {
    'no-proto': 0,
    'no-console': 'off',
    'node/file-extension-in-import': ['error', 'always'],
  },
  plugins: ['jest', 'node'],
};
