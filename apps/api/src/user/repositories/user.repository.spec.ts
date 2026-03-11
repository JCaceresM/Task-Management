import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '@/prisma/prisma.service';
import { PrismaUserRepository } from './user.repository';
import { mockDeep, DeepMockProxy } from 'jest-mock-extended';
import { PrismaClient } from '@prisma/client';

describe('PrismaUserRepository', () => {
  let repository: PrismaUserRepository;
  let prismaMock: DeepMockProxy<PrismaClient>;

  beforeEach(async () => {
    prismaMock = mockDeep<PrismaClient>();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaUserRepository,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    repository = module.get<PrismaUserRepository>(PrismaUserRepository);
  });

  describe('create', () => {
    it('should successfully create a user', async () => {
      const mockDate = new Date();
      const userData = {
        email: 'test@example.com',
        password: 'hashedpassword',
        name: 'John Doe',
      };
      const createdUser = {
        id: '123-uuid',
        ...userData,
        createdAt: mockDate,
        updatedAt: mockDate,
      };

      (prismaMock.user.create as unknown as jest.Mock).mockResolvedValue(createdUser);
      const result = await repository.create(userData);
      expect(result).toEqual(createdUser);
      expect(prismaMock.user.create).toHaveBeenCalledWith({ data: userData });
    });
  });

  describe('findByEmail', () => {
    it('should return a user if found', async () => {
      const mockDate = new Date();
      const existingUser = {
        id: '123-uuid',
        email: 'test@example.com',
        password: 'hashedpassword',
        name: 'John Doe',
        createdAt: mockDate,
        updatedAt: mockDate,
      };

      (prismaMock.user.findUnique as unknown as jest.Mock).mockResolvedValue(existingUser);
      const result = await repository.findByEmail('test@example.com');
      expect(result).toEqual(existingUser);
      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('should return null if user not found', async () => {
      (prismaMock.user.findUnique as unknown as jest.Mock).mockResolvedValue(null);
      const result = await repository.findByEmail('nonexistent@example.com');
      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('should return a user if found', async () => {
      const mockDate = new Date();
      const existingUser = {
        id: '123-uuid',
        email: 'test@example.com',
        password: 'hashedpassword',
        name: 'John Doe',
        createdAt: mockDate,
        updatedAt: mockDate,
      };

      (prismaMock.user.findUnique as unknown as jest.Mock).mockResolvedValue(existingUser);
      const result = await repository.findById('123-uuid');
      expect(result).toEqual(existingUser);
    });

    it('should return null if user not found', async () => {
      (prismaMock.user.findUnique as unknown as jest.Mock).mockResolvedValue(null);
      const result = await repository.findById('nonexistent-uuid');
      expect(result).toBeNull();
    });
  });
});
