import { ExecutionContext, CallHandler, ConflictException } from '@nestjs/common';
import { of } from 'rxjs';
import { IdempotencyInterceptor } from './idempotency.interceptor';
import { PrismaService } from '@/prisma/prisma.service';

describe('IdempotencyInterceptor', () => {
  let interceptor: IdempotencyInterceptor;
  let prismaMock: Partial<PrismaService>;
  let contextMock: ExecutionContext;
  let callHandlerMock: CallHandler;
  let requestMock: Record<string, unknown>;
  let responseMock: Record<string, unknown>;

  beforeEach(() => {
    requestMock = {
      method: 'POST',
      headers: {
        'idempotency-key': 'test-uuid-123',
      },
      url: '/tasks',
    };

    responseMock = {
      statusCode: 201,
      status: jest.fn().mockReturnThis(),
    };

    contextMock = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: () => requestMock,
        getResponse: () => responseMock,
      }),
    } as unknown as ExecutionContext;

    callHandlerMock = {
      handle: jest.fn().mockReturnValue(of({ data: 'success' })),
    };

    prismaMock = {
      idempotencyKey: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      } as unknown as PrismaService['idempotencyKey'],
    };

    interceptor = new IdempotencyInterceptor(prismaMock as PrismaService);
  });

  it('should pass through if no idempotency key is present', async () => {
    requestMock.headers = {}; // Remove key
    
    const result = await interceptor.intercept(contextMock, callHandlerMock);
    
    expect(callHandlerMock.handle).toHaveBeenCalled();
    expect(prismaMock.idempotencyKey?.findUnique).not.toHaveBeenCalled();
    
    // Subscribe to execute the observable
    result.subscribe();
  });

  it('should throw ConflictException if request is already in flight (status null)', async () => {
    (prismaMock.idempotencyKey?.findUnique as jest.Mock).mockResolvedValue({
      id: 'test-uuid-123',
      method: 'POST',
      path: '/tasks',
      responseStatus: null,
    });

    await expect(interceptor.intercept(contextMock, callHandlerMock)).rejects.toThrow(ConflictException);
    expect(callHandlerMock.handle).not.toHaveBeenCalled();
  });

  it('should return cached response if key already processed', async () => {
    (prismaMock.idempotencyKey?.findUnique as jest.Mock).mockResolvedValue({
      id: 'test-uuid-123',
      method: 'POST',
      path: '/tasks',
      responseStatus: 201,
      responseBody: { cached: true },
    });

    const result = await interceptor.intercept(contextMock, callHandlerMock);
    
    expect((responseMock.status as jest.Mock)).toHaveBeenCalledWith(201);
    expect(callHandlerMock.handle).not.toHaveBeenCalled();

    // Verify observable emits cached data
    let emittedData;
    result.subscribe(data => emittedData = data);
    expect(emittedData).toEqual({ cached: true });
  });

  it('should lock key, let request pass, and then update key with response', async () => {
    // 1. Initial lookup -> null
    (prismaMock.idempotencyKey?.findUnique as jest.Mock).mockResolvedValue(null);
    
    // 2. Mock create lock
    (prismaMock.idempotencyKey?.create as jest.Mock).mockResolvedValue({});
    
    // 3. Mock final update
    (prismaMock.idempotencyKey?.update as jest.Mock).mockResolvedValue({});

    const observable = await interceptor.intercept(contextMock, callHandlerMock);

    expect(prismaMock.idempotencyKey?.create).toHaveBeenCalledWith({
      data: {
        id: 'test-uuid-123',
        method: 'POST',
        path: '/tasks',
        responseStatus: null,
        responseBody: undefined,
      },
    });

    // Resolve observable to trigger the `tap` side effect
    await new Promise((resolve) => {
      observable.subscribe({
        complete: resolve as unknown as () => void
      });
    });

    // Check that the interceptor captured the response and updated DB
    expect(prismaMock.idempotencyKey?.update).toHaveBeenCalledWith({
      where: { id: 'test-uuid-123' },
      data: {
        responseStatus: 201,
        responseBody: { data: 'success' },
      },
    });
  });
});
