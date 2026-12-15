import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { EUserStatus } from '../utilities/db.utils';

/** Requires a valid Bearer token on every route that is not @Public(). The user is re-read each request, so deactivating a user or changing their password takes effect at once. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()])) return true;

    const request = context.switchToHttp().getRequest();
    const [scheme, token] = (request.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedException();

    let payload: { sub: number; iat: number };
    try {
      payload = await this.jwt.verifyAsync<{ sub: number; iat: number }>(token);
    } catch {
      throw new UnauthorizedException();
    }

    const user = await this.users.findOne({ where: { id: payload.sub }, select: { id: true, fullName: true, email: true, role: true, status: true, lastLoginAt: true, passwordChangedAt: true, createdAt: true, updatedAt: true } });
    if (!user || user.status !== EUserStatus.ACTIVE) throw new UnauthorizedException();

    // `iat` is in whole seconds, so compare in whole seconds too; a token issued right after the change must still work.
    if (user.passwordChangedAt && payload.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) throw new UnauthorizedException();
    delete user.passwordChangedAt;

    request.user = user;
    return true;
  }
}
