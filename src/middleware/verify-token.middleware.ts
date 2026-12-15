import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { NextFunction, Request, Response } from 'express';
import { IUserDetails } from '../common/models/common.model';
import { EUserStatus } from '../common/utilities/db.utils';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { ITokenPayload } from '../interface/auth.interface';
import { UsersService } from '../users/users.service';

export interface ExtendedRequest extends Request {
  userDetails?: IUserDetails;
}

/**
 * Authenticates every request that is not listed in PUBLIC_ROUTES. It checks the Bearer token, re-reads the user (so a
 * deactivated user or a bumped tokenVersion is refused at once) and sets `req.userDetails` for guards and controllers.
 */
@Injectable()
export class VerifyTokenMiddleware implements NestMiddleware {
  private readonly logger = new Logger(VerifyTokenMiddleware.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async use(req: ExtendedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const [scheme, token] = (req.headers.authorization ?? '').split(' ');
      if (scheme !== 'Bearer' || !token) return this.reject(res);

      const payload = await this.jwtService.verifyAsync<ITokenPayload>(token);
      const user = await this.usersService.findForAuth(payload.sub);
      if (!user || user.status !== EUserStatus.ACTIVE || user.tokenVersion !== payload.tokenVersion) return this.reject(res);

      req.userDetails = { userId: user.id, userDisplayName: user.fullName, userType: user.role, roleId: user.roleId, userIpAddress: req.ip };
      next();
    } catch (error) {
      this.logger.debug(`Token rejected: ${error instanceof Error ? error.message : 'unknown error'}`);
      this.reject(res);
    }
  }

  private reject(res: Response): void {
    res.status(401).json({ statusCode: 401, message: responseMessage.unauthorized() });
  }
}
