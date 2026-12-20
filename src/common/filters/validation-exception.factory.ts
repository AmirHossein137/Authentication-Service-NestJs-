import { BadRequestException } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { ErrorCode } from './api-error-response.interface';
import { flattenValidationErrors } from './validation-errors';

export function createValidationException(
  errors: ValidationError[],
): BadRequestException {
  return new BadRequestException(
    {
      message: 'اطلاعات وارد شده معتبر نیست',
      errors: flattenValidationErrors(errors),
    },
    { errorCode: ErrorCode.VALIDATION_ERROR },
  );
}

export { flattenValidationErrors } from './validation-errors';
