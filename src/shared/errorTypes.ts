export type SuggestionError = 'api_error' | 'offline' | 'no_history';

export class ApiTargetBlockedMapError extends Error {
  constructor(message = 'Google Maps API unavailable') {
    super(message);
    this.name = 'ApiTargetBlockedMapError';
  }
}

export interface MigrationError {
  type: 'migration_error';
  version: number;
  cause: string;
}
