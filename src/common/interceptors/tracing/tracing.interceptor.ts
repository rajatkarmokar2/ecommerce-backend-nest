import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { tap } from 'rxjs/operators';

@Injectable()
export class TracingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const traceId = Math.random().toString(36).substring(7);
    const req = context.switchToHttp().getRequest();

    req.traceId = traceId;

    return next.handle().pipe(
      tap(() => {
        console.log(`[TRACE ${traceId}] ${req.method} ${req.url}`);
      }),
    );
  }
}