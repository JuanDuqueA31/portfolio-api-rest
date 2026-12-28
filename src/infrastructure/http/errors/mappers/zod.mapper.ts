import { ZodError } from 'zod';
import { ValidationException } from '../../../../shared/errors/domain-errors.js';
import type { ErrorMapper } from '../error-mapper.js';

export const zodErrorMapper: ErrorMapper = (error) => {
  if (!(error instanceof ZodError)) return null;

  return new ValidationException('Invalid request data', {
    fields: error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    })),
  });
};
