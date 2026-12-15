import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { EUserRole } from '../common/utilities/db.utils';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { ExtendedRequest } from '../middleware/verify-token.middleware';

/** For routes only admins may use (managing users and roles). */
@Injectable()
export class AdminPermissionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { userDetails }: ExtendedRequest = context.switchToHttp().getRequest();
    if (userDetails?.userType !== EUserRole.ADMIN) throw new ForbiddenException(responseMessage.accessDenied());

    return true;
  }
}
