import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  ConflictException,
  BadRequestException,
  HttpException,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '@/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<unknown>> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    // Idempotency usually applies to mutating requests (POST, PATCH, PUT, DELETE)
    if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
      return next.handle();
    }

    const idempotencyKey = request.headers['idempotency-key'];

    // If no key is provided, we can either throw an error (strict enforcement)
    // or just pass through. For broader compatibility initially, we pass through.
    if (!idempotencyKey) {
      return next.handle();
    }

    // 1. Check if the key exists
    const existingKey = await this.prisma.idempotencyKey.findUnique({
      where: { id: idempotencyKey },
    });

    if (existingKey) {
      if (existingKey.method !== request.method || existingKey.path !== request.url) {
        throw new BadRequestException('Idempotency key already used for a different request');
      }

      // 2. If it's currently processing (null responseStatus)
      if (existingKey.responseStatus === null) {
        throw new ConflictException('A request with this Idempotency-Key is currently being processed.');
      }

      // 3. If it has already completed, short-circuit and serve the cached response
      response.status(existingKey.responseStatus);
      return of(existingKey.responseBody);
    }

    // 4. If key does not exist, lock it by inserting a null status
    try {
      await this.prisma.idempotencyKey.create({
        data: {
          id: idempotencyKey,
          method: request.method,
          path: request.url,
          responseStatus: null,
          responseBody: undefined,
        },
      });
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && (error as Record<string, unknown>).code === 'P2002') {
        throw new ConflictException('A request with this Idempotency-Key is currently being processed.');
      }
      throw error;
    }

    // 5. Let the request continue and intercept the response
    return next.handle().pipe(
      tap({
        next: async (responseBody) => {
          // Update the key with the final execution result
          await this.prisma.idempotencyKey.update({
            where: { id: idempotencyKey },
            data: {
              responseStatus: response.statusCode,
              responseBody: (responseBody ? JSON.parse(JSON.stringify(responseBody)) : null) as Prisma.InputJsonValue,
            },
          }).catch(() => {});
        },
        error: async (error) => {
          const status = error instanceof HttpException ? error.getStatus() : 500;
          const body = error instanceof HttpException ? error.getResponse() : { message: 'Internal server error' };
          
          await this.prisma.idempotencyKey.update({
            where: { id: idempotencyKey },
            data: {
              responseStatus: status,
              responseBody: (typeof body === 'object' ? body : { message: body }) as Prisma.InputJsonValue,
            },
          }).catch(() => {});
        }
      }),
    );
  }
}

