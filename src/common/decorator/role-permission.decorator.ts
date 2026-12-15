import { SetMetadata } from '@nestjs/common';
import { IRequiredPermission } from '../../interface/permission.interface';

/**
 * Declares what a route needs. PermissionGuard allows the request if the user's role has any one of the listed permissions.
 * @example @RolePermission([{ module: ERoleModules.ISSUES, operation: ERoleOperations.ADD }])
 */
export const RolePermission = (permissionList: IRequiredPermission[]) => SetMetadata('rolePermission', permissionList);
