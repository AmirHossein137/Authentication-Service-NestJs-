import {
  ApiErrorDetails,
  ErrorCode,
  ValidationIssue,
} from './api-error-response.interface';

export interface NormalizedError {
  statusCode: number;
  errorCode: string;
  message: string;
  details: ApiErrorDetails | null;
}

const HTTP_STATUS = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  REQUEST_TIMEOUT: 408,
  CONFLICT: 409,
  GONE: 410,
  PAYLOAD_TOO_LARGE: 413,
  UNSUPPORTED_MEDIA_TYPE: 415,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
} as const;

const DEFAULT_MESSAGES: Record<number, string> = {
  [HTTP_STATUS.BAD_REQUEST]: 'اطلاعات وارد شده معتبر نیست',
  [HTTP_STATUS.UNAUTHORIZED]: 'احراز هویت انجام نشد',
  [HTTP_STATUS.FORBIDDEN]: 'دسترسی به این بخش مجاز نیست',
  [HTTP_STATUS.NOT_FOUND]: 'مورد درخواستی یافت نشد',
  [HTTP_STATUS.METHOD_NOT_ALLOWED]: 'این متد برای این مسیر مجاز نیست',
  [HTTP_STATUS.REQUEST_TIMEOUT]: 'زمان درخواست به پایان رسید',
  [HTTP_STATUS.CONFLICT]: 'این عملیات با وضعیت فعلی داده‌ها در تضاد است',
  [HTTP_STATUS.GONE]: 'منبع درخواستی دیگر در دسترس نیست',
  [HTTP_STATUS.PAYLOAD_TOO_LARGE]: 'حجم داده ارسالی بیش از حد مجاز است',
  [HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE]: 'نوع داده ارسالی پشتیبانی نمی‌شود',
  [HTTP_STATUS.UNPROCESSABLE_ENTITY]: 'درخواست قابل پردازش نیست',
  [HTTP_STATUS.TOO_MANY_REQUESTS]: 'تعداد درخواست‌ها بیش از حد مجاز است',
  [HTTP_STATUS.INTERNAL_SERVER_ERROR]: 'خطای داخلی سرور رخ داد',
  [HTTP_STATUS.BAD_GATEWAY]: 'سرویس وابسته پاسخ معتبری نداد',
  [HTTP_STATUS.SERVICE_UNAVAILABLE]: 'سرویس موقتا در دسترس نیست',
  [HTTP_STATUS.GATEWAY_TIMEOUT]: 'سرویس وابسته در زمان مقرر پاسخ نداد',
};

const STATUS_ERROR_CODES: Record<number, string> = {
  [HTTP_STATUS.BAD_REQUEST]: ErrorCode.BAD_REQUEST,
  [HTTP_STATUS.UNAUTHORIZED]: ErrorCode.UNAUTHORIZED,
  [HTTP_STATUS.FORBIDDEN]: ErrorCode.FORBIDDEN,
  [HTTP_STATUS.NOT_FOUND]: ErrorCode.NOT_FOUND,
  [HTTP_STATUS.METHOD_NOT_ALLOWED]: ErrorCode.METHOD_NOT_ALLOWED,
  [HTTP_STATUS.REQUEST_TIMEOUT]: ErrorCode.REQUEST_TIMEOUT,
  [HTTP_STATUS.CONFLICT]: ErrorCode.CONFLICT,
  [HTTP_STATUS.GONE]: ErrorCode.GONE,
  [HTTP_STATUS.PAYLOAD_TOO_LARGE]: ErrorCode.PAYLOAD_TOO_LARGE,
  [HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE]: ErrorCode.UNSUPPORTED_MEDIA_TYPE,
  [HTTP_STATUS.UNPROCESSABLE_ENTITY]: ErrorCode.UNPROCESSABLE_ENTITY,
  [HTTP_STATUS.TOO_MANY_REQUESTS]: ErrorCode.TOO_MANY_REQUESTS,
  [HTTP_STATUS.INTERNAL_SERVER_ERROR]: ErrorCode.INTERNAL_SERVER_ERROR,
  [HTTP_STATUS.BAD_GATEWAY]: ErrorCode.BAD_GATEWAY,
  [HTTP_STATUS.SERVICE_UNAVAILABLE]: ErrorCode.SERVICE_UNAVAILABLE,
  [HTTP_STATUS.GATEWAY_TIMEOUT]: ErrorCode.GATEWAY_TIMEOUT,
};

const FRAMEWORK_MESSAGES = new Set([
  'Bad Request',
  'Unauthorized',
  'Forbidden',
  'Not Found',
  'Method Not Allowed',
  'Request Timeout',
  'Conflict',
  'Gone',
  'Payload Too Large',
  'Unsupported Media Type',
  'Unprocessable Entity',
  'Too Many Requests',
  'Internal Server Error',
  'Not Implemented',
  'Bad Gateway',
  'Service Unavailable',
  'Gateway Timeout',
  'Http Version Not Supported',
  'Not Acceptable',
  'Precondition Failed',
  "I'm a Teapot",
  'Misdirected',
]);

const DUPLICATE_CODES = new Set(['23505', '1062', 'ER_DUP_ENTRY']);
const FOREIGN_KEY_CODES = new Set([
  '23503',
  '1451',
  '1452',
  'ER_ROW_IS_REFERENCED_2',
  'ER_NO_REFERENCED_ROW_2',
]);
const BAD_VALUE_CODES = new Set(['23502', '22P02', 'ER_BAD_NULL_ERROR']);

export function normalizeException(exception: unknown): NormalizedError {
  const databaseError = mapDatabaseError(exception);
  if (databaseError) {
    return databaseError;
  }

  if (isHttpException(exception)) {
    return normalizeHttpException(exception);
  }

  const httpError = readHttpError(exception);
  if (httpError) {
    return normalizeHttpError(httpError);
  }

  return internalError();
}

function normalizeHttpException(exception: HttpExceptionLike): NormalizedError {
  const statusCode = exception.getStatus();
  const payload = exception.getResponse();
  const payloadObject = isRecord(payload) ? payload : null;
  const rawMessage = readMessage(payload);
  const details = readValidationDetails(payloadObject, rawMessage);
  const errorCode =
    readErrorCode(exception.errorCode) ??
    readErrorCode(payloadObject?.errorCode) ??
    (details ? ErrorCode.VALIDATION_ERROR : codeFromStatus(statusCode));

  if (statusCode >= HTTP_STATUS.INTERNAL_SERVER_ERROR) {
    return {
      statusCode,
      errorCode,
      message: defaultMessage(statusCode),
      details: null,
    };
  }

  return {
    statusCode,
    errorCode,
    message: resolveClientMessage(statusCode, rawMessage, details),
    details,
  };
}

function normalizeHttpError(error: HttpErrorLike): NormalizedError {
  const statusCode = isHttpStatus(error.statusCode)
    ? error.statusCode
    : HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const hideMessage =
    statusCode >= HTTP_STATUS.INTERNAL_SERVER_ERROR || error.expose === false;

  return {
    statusCode,
    errorCode: codeFromStatus(statusCode),
    message: hideMessage ? defaultMessage(statusCode) : error.message,
    details: null,
  };
}

function mapDatabaseError(exception: unknown): NormalizedError | null {
  if (!isRecord(exception)) {
    return null;
  }

  if (exception.name === 'EntityNotFoundError') {
    return {
      statusCode: HTTP_STATUS.NOT_FOUND,
      errorCode: ErrorCode.NOT_FOUND,
      message: defaultMessage(HTTP_STATUS.NOT_FOUND),
      details: null,
    };
  }

  if (exception.name !== 'QueryFailedError') {
    return null;
  }

  const driverCode = readDriverCode(exception);

  if (driverCode && DUPLICATE_CODES.has(driverCode)) {
    return {
      statusCode: HTTP_STATUS.CONFLICT,
      errorCode: ErrorCode.DUPLICATE_ENTRY,
      message: 'این اطلاعات قبلا ثبت شده است',
      details: null,
    };
  }

  if (driverCode && FOREIGN_KEY_CODES.has(driverCode)) {
    return {
      statusCode: HTTP_STATUS.CONFLICT,
      errorCode: ErrorCode.CONFLICT,
      message: defaultMessage(HTTP_STATUS.CONFLICT),
      details: null,
    };
  }

  if (driverCode && BAD_VALUE_CODES.has(driverCode)) {
    return {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      errorCode: ErrorCode.BAD_REQUEST,
      message: defaultMessage(HTTP_STATUS.BAD_REQUEST),
      details: null,
    };
  }

  return internalError();
}

function readValidationDetails(
  payload: Record<string, unknown> | null,
  rawMessage: string | string[] | null,
): ApiErrorDetails | null {
  const structured = readStructuredIssues(payload?.errors);
  if (structured) {
    return { errors: structured };
  }

  if (Array.isArray(rawMessage) && rawMessage.length > 0) {
    return {
      errors: rawMessage.map((message) => ({ messages: [message] })),
    };
  }

  return null;
}

function readStructuredIssues(value: unknown): ValidationIssue[] | null {
  if (!Array.isArray(value) || value.length === 0) {
    return null;
  }

  const issues = value.flatMap((item) => {
    if (!isRecord(item) || !Array.isArray(item.messages)) {
      return [];
    }

    const messages = item.messages.filter(
      (message): message is string => typeof message === 'string',
    );

    if (messages.length === 0) {
      return [];
    }

    return [
      {
        field: typeof item.field === 'string' ? item.field : undefined,
        messages,
      },
    ];
  });

  return issues.length > 0 ? issues : null;
}

function resolveClientMessage(
  statusCode: number,
  rawMessage: string | string[] | null,
  details: ApiErrorDetails | null,
): string {
  if (details) {
    if (typeof rawMessage === 'string' && !isFrameworkMessage(rawMessage)) {
      return rawMessage;
    }

    return defaultMessage(statusCode);
  }

  if (typeof rawMessage === 'string' && !isFrameworkMessage(rawMessage)) {
    return rawMessage;
  }

  return defaultMessage(statusCode);
}

function readMessage(payload: unknown): string | string[] | null {
  if (typeof payload === 'string' && payload.trim()) {
    return payload;
  }

  if (!isRecord(payload)) {
    return null;
  }

  if (typeof payload.message === 'string' && payload.message.trim()) {
    return payload.message;
  }

  if (Array.isArray(payload.message)) {
    const messages = payload.message.filter(
      (message): message is string => typeof message === 'string',
    );
    return messages.length > 0 ? messages : null;
  }

  return null;
}

function readHttpError(exception: unknown): HttpErrorLike | null {
  if (!isRecord(exception)) {
    return null;
  }

  const statusCode = exception.statusCode;
  const message = exception.message;

  if (
    typeof statusCode !== 'number' ||
    typeof message !== 'string' ||
    !message.trim()
  ) {
    return null;
  }

  const isFastifyError =
    exception.constructor?.name === 'FastifyError' ||
    (exception.code === 'FST_ERR_VALIDATION' && statusCode < 500);
  const isHttpErrorsLibrary =
    typeof exception.expose === 'boolean' && exception.status === statusCode;
  const isPlainHttpError =
    !(exception instanceof Error) && isHttpStatus(statusCode);

  if (!isFastifyError && !isHttpErrorsLibrary && !isPlainHttpError) {
    return null;
  }

  return {
    statusCode,
    message,
    expose:
      typeof exception.expose === 'boolean' ? exception.expose : undefined,
  };
}

function readDriverCode(exception: Record<string, unknown>): string | null {
  if (
    typeof exception.code === 'string' ||
    typeof exception.code === 'number'
  ) {
    return String(exception.code);
  }

  if (!isRecord(exception.driverError)) {
    return null;
  }

  const driverCode = exception.driverError.code;
  if (typeof driverCode === 'string' || typeof driverCode === 'number') {
    return String(driverCode);
  }

  return null;
}

function readErrorCode(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

function codeFromStatus(statusCode: number): string {
  return (
    STATUS_ERROR_CODES[statusCode] ??
    (statusCode >= 500
      ? ErrorCode.INTERNAL_SERVER_ERROR
      : ErrorCode.BAD_REQUEST)
  );
}

function defaultMessage(statusCode: number): string {
  return (
    DEFAULT_MESSAGES[statusCode] ??
    (statusCode >= 500
      ? DEFAULT_MESSAGES[HTTP_STATUS.INTERNAL_SERVER_ERROR]
      : DEFAULT_MESSAGES[HTTP_STATUS.BAD_REQUEST])
  );
}

function isHttpException(value: unknown): value is HttpExceptionLike {
  return (
    isRecord(value) &&
    typeof value.getStatus === 'function' &&
    typeof value.getResponse === 'function'
  );
}

function isFrameworkMessage(message: string): boolean {
  return FRAMEWORK_MESSAGES.has(message);
}

function isHttpStatus(statusCode: number): boolean {
  return Number.isInteger(statusCode) && statusCode >= 400 && statusCode < 600;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function internalError(): NormalizedError {
  return {
    statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    errorCode: ErrorCode.INTERNAL_SERVER_ERROR,
    message: defaultMessage(HTTP_STATUS.INTERNAL_SERVER_ERROR),
    details: null,
  };
}

interface HttpExceptionLike {
  getStatus: () => number;
  getResponse: () => string | object;
  errorCode?: string;
}

interface HttpErrorLike {
  statusCode: number;
  message: string;
  expose?: boolean;
}
