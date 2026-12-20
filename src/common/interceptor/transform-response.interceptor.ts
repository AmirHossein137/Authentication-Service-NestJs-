import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';

export interface Response<T = unknown> {
  success: boolean;
  data: T | null;
  message: string;
  timestamp: string;
}

@Injectable()
export class TransformResponseInterceptor implements NestInterceptor<
  unknown,
  Response<unknown>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<Response<unknown>> {
    const request = context.switchToHttp().getRequest<{
      method: string;
    }>();

    const response = context.switchToHttp().getResponse<{
      statusCode: number;
    }>();

    return next.handle().pipe(
      map((data: unknown): Response<unknown> => {
        // Already Transformed Response
        if (this.isApiResponse(data)) {
          return data;
        }

        // Handle No Content Response
        if (response.statusCode === 204) {
          response.statusCode = 200;

          return {
            success: true,
            data: null,
            message: this.getDefaultMessage(request.method, 204),
            timestamp: new Date().toISOString(),
          };
        }

        // Default Message
        let responseData = data;
        let message = this.getDefaultMessage(
          request.method,
          response.statusCode,
        );

        // Custom Message
        if (this.isCustomMessageResponse(data)) {
          const { message: customMessage, ...rest } = data;

          responseData = rest;
          message = customMessage;
        }

        return {
          success: true,
          data: responseData ?? null,
          message,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }

  // Check Already Transformed Response
  private isApiResponse(value: unknown): value is Response<unknown> {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;

    return (
      typeof candidate.success === 'boolean' &&
      'data' in candidate &&
      typeof candidate.message === 'string' &&
      typeof candidate.timestamp === 'string'
    );
  }

  // Check Custom Message Response
  private isCustomMessageResponse(
    value: unknown,
  ): value is Record<string, unknown> & { message: string } {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;

    return (
      typeof candidate.message === 'string' &&
      candidate.message.trim().length > 0
    );
  }

  // Default Messages
  private getDefaultMessage(method: string, statusCode: number): string {
    const messages: Record<string, Record<number, string>> = {
      GET: {
        200: 'اطلاعات با موفقیت دریافت شد',
      },

      POST: {
        200: 'عملیات با موفقیت انجام شد',
        201: 'اطلاعات با موفقیت ثبت شد',
      },

      PATCH: {
        200: 'اطلاعات با موفقیت ویرایش شد',
      },

      PUT: {
        200: 'اطلاعات با موفقیت بروزرسانی شد',
      },

      DELETE: {
        200: 'اطلاعات با موفقیت حذف شد',
        204: 'اطلاعات با موفقیت حذف شد',
      },
    };

    return messages[method]?.[statusCode] || 'عملیات با موفقیت انجام شد';
  }
}
