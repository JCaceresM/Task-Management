import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from '../services/auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: Partial<AuthService>;

  beforeEach(async () => {
    authService = {
      register: jest.fn(),
      login: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  describe('register', () => {
    it('should call authService.register and return the result', async () => {
      const payload = {
        email: 'test@example.com',
        password: 'pass',
        name: 'Tester',
      };
      const expectedResult = {
        access_token: 'token',
        user: { id: '1', ...payload, createdAt: new Date(), updatedAt: new Date() },
      };

      (authService.register as jest.Mock).mockResolvedValue(expectedResult as unknown);

      const result = await controller.register(payload);
      expect(result).toEqual(expectedResult);
      expect(authService.register).toHaveBeenCalledWith(payload);
    });
  });

  describe('login', () => {
    it('should call authService.login and return the result', async () => {
      const payload = { email: 'test@example.com', password: 'pass' };
      const expectedResult = {
        access_token: 'token',
        user: { id: '1', ...payload, name: null, createdAt: new Date(), updatedAt: new Date() },
      };

      (authService.login as jest.Mock).mockResolvedValue(expectedResult as unknown);

      const result = await controller.login(payload);
      expect(result).toEqual(expectedResult);
      expect(authService.login).toHaveBeenCalledWith(payload);
    });
  });
});
