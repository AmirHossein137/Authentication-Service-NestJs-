import {
  ArgumentsHost,
  Catch,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { BaseExceptionFilter, HttpAdapterHost } from '@nestjs/core';
import { ApiErrorResponse } from './api-error-response.interface';
import { normalizeException } from './exception-normalizer';

@Catch()
@Injectable()
export class HttpExceptionFilter extends BaseExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  constructor(private readonly adapterHost: HttpAdapterHost) {
    super();
  }

  override catch(exception: unknown, host: ArgumentsHost): void {
    if (host.getType() !== 'http') {
      super.catch(exception, host);
      return;
    }

    const httpAdapter =
      this.adapterHost.httpAdapter ?? this.httpAdapterHost?.httpAdapter;
    if (!httpAdapter) {
      super.catch(exception, host);
      return;
    }

    const context = host.switchToHttp();
    const response = context.getResponse();

    if (httpAdapter.isHeadersSent(response)) {
      super.catch(exception, host);
      return;
    }

    const request = context.getRequest();
    const path = String(httpAdapter.getRequestUrl(request) ?? '');
    const normalized = normalizeException(exception);

    if (normalized.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${normalized.statusCode} ${path}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const body: ApiErrorResponse = {
      success: false,
      data: normalized.details,
      message: normalized.message,
      timestamp: new Date().toISOString(),
      statusCode: normalized.statusCode,
      errorCode: normalized.errorCode,
      path,
    };

    httpAdapter.reply(response, body, normalized.statusCode);
  }
}
