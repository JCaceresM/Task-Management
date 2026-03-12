import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { USER_REPOSITORY } from '@/user/repositories/user.repository.interface';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;
  let userRepository: Record<string, jest.Mock>;

  beforeEach(async () => {
    userRepository = {
      findByEmail: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: { signAsync: jest.fn() },
        },
        {
          provide: USER_REPOSITORY,
          useValue: userRepository,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);
  });

  describe('register', () => {
    it('creates a user when valid', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      const hashedPassword = 'hashed_password';
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);

      userRepository.create.mockResolvedValue({
        id: '123-uuid',
        email: 'test@example.com',
        name: 'Tester',
      });
      (jwtService.signAsync as jest.Mock).mockResolvedValue('jwt-token');

      const result = await service.register({
        email: 'test@example.com',
        password: 'pass',
        name: 'Tester',
      });
      expect(result).toHaveProperty('access_token', 'jwt-token');
      expect(result.user).toMatchObject({
        email: 'test@example.com',
        name: 'Tester',
      });
    });

    it('throws ConflictException if email exists', async () => {
      userRepository.findByEmail.mockResolvedValue({
        email: 'test@example.com',
      });
      await expect(
        service.register({ email: 'test@example.com', password: 'pass' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('returns jwt on valid credentials', async () => {
      userRepository.findByEmail.mockResolvedValue({
        id: '123-uuid',
        email: 'test@example.com',
        password: 'hashed_password',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwtService.signAsync as jest.Mock).mockResolvedValue('jwt-token');

      const result = await service.login({
        email: 'test@example.com',
        password: 'pass',
      });
      expect(result).toHaveProperty('access_token', 'jwt-token');
    });

    it('throws UnauthorizedException on invalid password', async () => {
      userRepository.findByEmail.mockResolvedValue({
        password: 'hashed_password',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.login({ email: 'test@example.com', password: 'wrong' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException on unknown email', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      await expect(
        service.login({ email: 'unknown@example.com', password: 'wrong' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
