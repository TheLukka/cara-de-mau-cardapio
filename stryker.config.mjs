export default {
  mutate: ['catalog/favorites.js'],
  testRunner: 'command',
  commandRunner: { command: 'node --test tests/favorites.test.mjs' },
  concurrency: 2,
  reporters: ['clear-text', 'progress'],
  thresholds: { high: 80, low: 60, break: 60 }
};
