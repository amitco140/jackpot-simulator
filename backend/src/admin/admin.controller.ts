import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AdminGuard } from './admin.guard';
import { JwtAuthGuard } from 'src/auth/auth.guard';
import { AdminService } from './admin.service';
import {
  AdminApprovalDto,
  ChangeBalanceDto,
  DeleteUserDto,
} from 'src/dtos/Admin.dto';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getUsers() {
    return await this.adminService.getUsers();
  }

  @Post('setApproved')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async approveUser(@Body() body: AdminApprovalDto) {
    const approved = await this.adminService.setApproved(
      body.userId,
      body.approved,
    );

    return {
      approved,
    };
  }

  @Post('deleteUser')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async deleteUser(@Body() body: DeleteUserDto) {
    await this.adminService.deleteUser(body.userId);

    return {
      deleted: true,
    };
  }

  @Post('changeBalance')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async changeBalance(@Body() body: ChangeBalanceDto) {
    const balance = await this.adminService.changeBalance(
      body.userId,
      body.balance,
    );

    return {
      balance,
    };
  }
}
