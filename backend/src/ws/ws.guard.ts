import { CanActivate, Injectable, Inject, forwardRef } from '@nestjs/common';
import { Observable } from 'rxjs';
import { UsersService } from 'src/users/users.service';
import * as jwt from 'jsonwebtoken';
import 'dotenv/config';

@Injectable()
export class WsGuard implements CanActivate {
  constructor(
    @Inject(forwardRef(() => UsersService))
    private userService: UsersService,
  ) {}

  canActivate(
    context: any,
  ): boolean | any | Promise<boolean | any> | Observable<boolean | any> {
    const bearerToken =
      context.args[0].handshake.headers.authorization.split(' ')[1];
    try {
      const decoded = jwt.verify(bearerToken, process.env.JWT_SECRET) as any;
      return new Promise((resolve, reject) => {
        return this.userService.findOneById(decoded.sub).then((user) => {
          if (user) {
            const { password, ...result } = user;
            context.args[0].user = result;
            resolve(user);
          } else {
            reject(false);
          }
        });
      });
    } catch (ex) {
      return false;
    }
  }
}
