import * as migration_20261210_132628_initial from './20261210_132628_initial';
import * as migration_20261210_190000_media_objectkey from './20261210_190000_media_objectkey';

export const migrations = [
  {
    up: migration_20261210_132628_initial.up,
    down: migration_20261210_132628_initial.down,
    name: '20261210_132628_initial',
  },
  {
    up: migration_20261210_190000_media_objectkey.up,
    down: migration_20261210_190000_media_objectkey.down,
    name: '20261210_190000_media_objectkey',
  },
];
