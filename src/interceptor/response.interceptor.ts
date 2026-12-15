import { CallHandler, ExecutionContext, HttpStatus, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IResponse, IResponseObj } from '../interface/response.interface';

/** Wraps what a controller returns ({ data, message }) as { statusCode, data, message }, so every response has one shape. */
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<IResponse<T>, IResponseObj<T>> {
  intercept(_context: ExecutionContext, next: CallHandler<IResponse<T>>): Observable<IResponseObj<T>> {
    return next.handle().pipe(map(result => ({ statusCode: HttpStatus.OK, data: result?.data, message: result?.message })));
  }
}
