import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import type { AuthResponse } from '@tasks/shared';
import { USER_REPOSITORY } from '../repositories/user.repository.interface';
import type { IUserRepository } from '../repositories/user.repository.interface';

@Injectable()
export class UserService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
  ) {}

  async getCurrentUser(userId: string): Promise<AuthResponse['user']> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
    };
  }
}
