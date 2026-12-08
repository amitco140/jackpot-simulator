import {
  Body,
  Controller,
  Get,
  Ip,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from 'src/dtos/Register.dto';
import { JwtAuthGuard, LocalAuthGuard } from './auth.guard';
import { ThrottleGuard } from './throttle.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() body: RegisterDto) {
    console.log(`[INFO] Registering user ${body.username}`);
    const user = await this.authService.register(body);

    return await this.authService.login(user);
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @UseGuards(ThrottleGuard)
  async login(@Request() req) {
    return await this.authService.login(req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    console.log(`[INFO] ${req.user.username} is accessing their profile.`);
    return req.user;
  }
}
