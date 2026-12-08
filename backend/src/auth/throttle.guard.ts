import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { RateLimiterMemory } from 'rate-limiter-flexible';

@Injectable()
export class ThrottleGuard implements CanActivate {
  private rateLimiter: RateLimiterMemory;

  constructor() {
    this.rateLimiter = new RateLimiterMemory({
      points: 5, // Allow 5 attempts
      duration: 60, // Per minute (60 seconds)
      blockDuration: 300, // Block for 5 minutes if limit is reached
    });
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const username = request.body.username; // or req.user if user is already authenticated

    try {
      // Consume 1 point per login attempt
      await this.rateLimiter.consume(username);
      return true;
    } catch (err) {
      // If user exceeds the limit, throw an exception
      throw new ForbiddenException('Too many login attempts. Try again later.');
    }
  }
}
