import { LoggerService } from '@/server/application/services/logger/logger.service';
import { Prisma } from '@prisma/client';
import 'server-only';
import { NotAuthenticatedError } from '../services/cookie/cookie.service';

export type ResponseStatus = 200 | 201 | 400 | 401 | 403 | 404 | 409 | 412 | 500;

export type ServiceResponse<T = unknown> = {
  success: true;
  status: ResponseStatus;
  message: string;
  data: T;
} | {
  success: false;
  status: ResponseStatus;
  message: string;
  error?: Error | unknown;
};

export class ResponseService {
  static readonly logger = new LoggerService(ResponseService.name);

  static Ok<T>(data: T, message = 'Success'): ServiceResponse<T> {
    return { success: true, message, status: 200, data };
  }

  static Created<T>(data: T, message = 'Created'): ServiceResponse<T> {
    return { success: true, message, status: 201, data };
  }

  static BadRequest<T = never>(message = 'Bad Request', error?: Error | unknown): ServiceResponse<T> {
    this.logger.warn(`BadRequest: ${message}`, error);
    return { success: false, message, status: 400, error };
  }

  static Unauthorized<T = never>(message = 'Unauthorized'): ServiceResponse<T> {
    this.logger.warn(`Unauthorized: ${message}`);
    return { success: false, message, status: 401 };
  }

  static Forbidden<T = never>(message = 'Forbidden'): ServiceResponse<T> {
    this.logger.warn(`Forbidden: ${message}`);
    return { success: false, message, status: 403 };
  }

  static NotFound<T = never>(message = 'Not Found'): ServiceResponse<T> {
    this.logger.warn(`NotFound: ${message}`);
    return { success: false, message, status: 404 };
  }

  static Conflict<T = never>(message = 'Conflict'): ServiceResponse<T> {
    this.logger.warn(`Conflict: ${message}`);
    return { success: false, message, status: 409 };
  }

  static PreconditionFailed<T = never>(message = 'Precondition Failed'): ServiceResponse<T> {
    this.logger.warn(`PreconditionFailed: ${message}`);
    return { success: false, message, status: 412 };
  }

  static InternalError<T = never>(message = 'Internal Server Error', error?: Error | unknown): ServiceResponse<T> {
    this.logger.warn(`InternalError: ${message}`);
    return { success: false, message, status: 500, error };
  }

  static unknow<T = never>(error?: unknown): ServiceResponse<T> {
    this.logger.error(`unknow error name: ${(error as Error)?.name}`, error);

    if (error instanceof Prisma.PrismaClientInitializationError) {
      return { success: false, message: 'Falha ao conectar no banco de dados', status: 500 };
    }

    if (error instanceof NotAuthenticatedError) {
      return { success: false, message: 'Not Authenticated', status: 401 };
    }

    if (error instanceof Error) {
      return { success: false, message: error.message, status: 400, error };
    }


    if (error instanceof Prisma.PrismaClientUnknownRequestError) {
      return { success: false, message: 'PrismaClientUnknownRequestError', status: 400, error };
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return { success: false, message: 'PrismaClientKnownRequestError', status: 400, error };
    }

    if (error instanceof Prisma.PrismaClientValidationError) {
      return { success: false, message: 'PrismaClientValidationError', status: 400, error };
    }

    return { success: false, message: 'unknown', status: 500, error };
  }
}