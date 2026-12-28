import type { BaseError } from '../../../shared/errors/base-error.js';

export type ErrorMapper = (error: unknown) => BaseError | null;
