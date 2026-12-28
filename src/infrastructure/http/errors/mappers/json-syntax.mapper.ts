import { ValidationException } from '../../../../shared/errors/domain-errors.js';
import type { ErrorMapper } from '../error-mapper.js';

export const jsonSyntaxErrorMapper: ErrorMapper = (error) => {
  if (typeof error !== 'object' || error === null) return null;
  if ((error as { type?: unknown }).type !== 'entity.parse.failed') return null;

  return new ValidationException('Malformed JSON body');
};
