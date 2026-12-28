import * as migration_20261228_165156_push_collections from './20261228_165156_push_collections';

export const migrations = [
  {
    up: migration_20261228_165156_push_collections.up,
    down: migration_20261228_165156_push_collections.down,
    name: '20261228_165156_push_collections'
  },
];
