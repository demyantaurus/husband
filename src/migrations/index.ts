import * as migration_20261210_132628_initial from './20261210_132628_initial';

export const migrations = [
  {
    up: migration_20261210_132628_initial.up,
    down: migration_20261210_132628_initial.down,
    name: '20261210_132628_initial'
  },
];
