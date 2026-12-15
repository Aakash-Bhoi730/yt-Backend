import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { Response } from 'express';
import { ExtendedRequest } from '../../middleware/verify-token.middleware';
import { responseMessage } from '../utilities/responseMessages.utils';

@Catch(ThrottlerException)
export class ThrottlerExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ThrottlerExceptionFilter.name);

  catch(exception: ThrottlerException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<ExtendedRequest>();
    const statusCode = HttpStatus.TOO_MANY_REQUESTS;

    this.logger.warn(`${request.method} ${request.url} - ${statusCode} - userId-[${request.userDetails?.userId}] - IP-[${request.ip}] ${exception.message}`);
    ctx.getResponse<Response>().status(statusCode).json({ statusCode, message: responseMessage.tooManyAttempts() });
  }
}
