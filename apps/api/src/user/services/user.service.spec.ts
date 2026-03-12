import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { UserService } from './user.service';
import { USER_REPOSITORY } from '../repositories/user.repository.interface';

describe('UserService', () => {
  let service: UserService;
  let userRepository: {
    findById: jest.Mock;
  };

  beforeEach(async () => {
    userRepository = {
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: USER_REPOSITORY,
          useValue: userRepository,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  describe('getCurrentUser', () => {
    it('returns a safe user payload when user exists', async () => {
      userRepository.findById.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        name: 'Tester',
        password: 'hashed-password',
      });

      const result = await service.getCurrentUser('user-1');

      expect(userRepository.findById).toHaveBeenCalledWith('user-1');
      expect(result).toEqual({
        id: 'user-1',
        email: 'test@example.com',
        name: 'Tester',
      });
    });

    it('throws UnauthorizedException when user does not exist', async () => {
      userRepository.findById.mockResolvedValue(null);

      await expect(service.getCurrentUser('missing-user')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
