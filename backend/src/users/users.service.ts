import { ConflictException, Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOne(username: string): Promise<User | null> {
    return await this.prisma.user.findFirst({
      where: {
        username: {
          equals: username,
          mode: 'insensitive',
        },
      },
    });
  }

  async findOneById(id: number): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: {
        id,
      },
    });
  }

  async create(data: {
    username: string;
    password: string;
  }): Promise<Omit<User, 'password'>> {
    if (await this.findOne(data.username)) {
      throw new ConflictException('User already exists');
    }

    const hash = await bcrypt.hash(data.password, 10);

    const user = await this.prisma.user.create({
      data: {
        username: data.username,
        password: hash,
      },
    });

    const { password, ...result } = user;

    return result;
  }

  async getLeaderboard() {
    return await this.prisma.user.findMany({
      orderBy: [
        {
          balance: 'desc',
        },
        {
          createdAt: 'asc',
        },
      ],
      select: {
        username: true,
        balance: true,
      },
    });
  }
}
