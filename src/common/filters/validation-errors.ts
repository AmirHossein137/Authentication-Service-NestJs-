import { ValidationError } from 'class-validator';
import { ValidationIssue } from './api-error-response.interface';

export function flattenValidationErrors(
  errors: ValidationError[],
  parent = '',
): ValidationIssue[] {
  return errors.flatMap((error) => {
    const field = parent ? `${parent}.${error.property}` : error.property;
    const current = error.constraints
      ? [{ field, messages: Object.values(error.constraints) }]
      : [];
    const children = error.children?.length
      ? flattenValidationErrors(error.children, field)
      : [];

    return [...current, ...children];
  });
}
