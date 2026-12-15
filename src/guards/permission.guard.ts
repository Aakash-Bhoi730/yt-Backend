import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { IRequiredPermission } from '../interface/permission.interface';
import { ExtendedRequest } from '../middleware/verify-token.middleware';
import { PermissionService } from '../permission/permission.service';

/** Use together with @RolePermission(). Admins pass; everyone else needs the permission through their role. */
@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permissionService: PermissionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissionList = this.reflector.get<IRequiredPermission[]>('rolePermission', context.getHandler());
    if (!requiredPermissionList?.length) throw new ForbiddenException('Permission metadata is missing');

    const { userDetails }: ExtendedRequest = context.switchToHttp().getRequest();
    if (!userDetails) throw new ForbiddenException(responseMessage.accessDenied());

    if (!(await this.permissionService.checkPermission(userDetails, requiredPermissionList))) throw new ForbiddenException(responseMessage.accessDenied());

    return true;
  }
}
