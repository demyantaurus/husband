import * as migration_20261228_165156_push_collections from './20261228_165156_push_collections';
import * as migration_20261228_183000_review_monitor from './20261228_183000_review_monitor';

export const migrations = [
  {
    up: migration_20261228_165156_push_collections.up,
    down: migration_20261228_165156_push_collections.down,
    name: '20261228_165156_push_collections'
  },
  {
    up: migration_20261228_183000_review_monitor.up,
    down: migration_20261228_183000_review_monitor.down,
    name: '20261228_183000_review_monitor'
  },
];
