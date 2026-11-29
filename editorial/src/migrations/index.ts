import * as migration_20261113_010434_initial_payload from './20261113_010434_initial_payload';
import * as migration_20261129_000526_rediseno_projects_legal from './20261129_000526_rediseno_projects_legal';

export const migrations = [
  {
    up: migration_20261113_010434_initial_payload.up,
    down: migration_20261113_010434_initial_payload.down,
    name: '20261113_010434_initial_payload',
  },
  {
    up: migration_20261129_000526_rediseno_projects_legal.up,
    down: migration_20261129_000526_rediseno_projects_legal.down,
    name: '20261129_000526_rediseno_projects_legal'
  },
];
