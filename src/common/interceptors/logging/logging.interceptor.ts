import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const req = context.switchToHttp().getRequest();
    const start = Date.now();

    console.log(`→ ${req.method} ${req.originalUrl}`);

    return next.handle().pipe(
      tap({
        next: () => {
          const time = Date.now() - start;
          console.log(`← ${req.method} ${req.originalUrl} - ${time}ms`);
        },
        error: (error) => {
          const time = Date.now() - start;
          console.error(
            `← ${req.method} ${req.originalUrl} - ${time}ms - ${error.message}`,
          );
        },
      }),
    );
  }
}
