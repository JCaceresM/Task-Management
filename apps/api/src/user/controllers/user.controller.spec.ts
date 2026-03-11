import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from '../services/user.service';

describe('UserController', () => {
  let controller: UserController;
  let userService: {
    getCurrentUser: jest.Mock;
  };

  beforeEach(async () => {
    userService = {
      getCurrentUser: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: userService,
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  describe('whoAmI', () => {
    it('delegates to userService and returns the current user', async () => {
      const expected = {
        id: 'user-1',
        email: 'test@example.com',
        name: 'Tester',
      };
      userService.getCurrentUser.mockResolvedValue(expected);

      const result = await controller.whoAmI({
        user: { id: 'user-1', email: 'test@example.com' },
      } as never);

      expect(userService.getCurrentUser).toHaveBeenCalledWith('user-1');
      expect(result).toEqual(expected);
    });
  });
});
