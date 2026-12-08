import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getUsers() {
    return await this.prisma.user.findMany({
      select: {
        id: true,
        username: true,
        balance: true,
        role: true,
        approved: true,
      },
    });
  }

  async setApproved(id: number, approved: boolean) {
    return (
      await this.prisma.user.update({
        where: {
          id: id,
        },
        data: {
          approved: approved,
        },
      })
    ).approved;
  }

  async deleteUser(id: number) {
    await this.prisma.user.delete({
      where: {
        id: id,
      },
    });
  }

  async changeBalance(id: number, balance: number) {
    return (
      await this.prisma.user.update({
        where: {
          id: id,
        },
        data: {
          balance: balance,
        },
      })
    ).balance;
  }
}
