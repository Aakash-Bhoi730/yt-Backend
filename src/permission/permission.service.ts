import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ROLE_MODULE_OPERATIONS } from '../common/constants/common.constant';
import { IUserDetails } from '../common/models/common.model';
import { ERoleModules, ERoleOperations, EUserRole } from '../common/utilities/db.utils';
import { RolePermission } from '../entities/rolePermission.entity';
import { IModulePermission, IPermissionStore, IRequiredPermission } from '../interface/permission.interface';

@Injectable()
export class PermissionService {
  constructor(@InjectRepository(RolePermission) private readonly rolePermissions: Repository<RolePermission>) {}

  /** True if the user's role has at least one of the listed permissions. Admins always pass. */
  async checkPermission(userDetails: IUserDetails, required: IRequiredPermission[]): Promise<boolean> {
    if (userDetails.userType === EUserRole.ADMIN) return true;
    if (!userDetails.roleId) return false;

    const granted = await this.rolePermissions.find({ where: { roleId: userDetails.roleId, module: In(required.map(r => r.module)) } });

    return required.some(r => granted.some(g => g.module === r.module && g.operation === r.operation));
  }

  /** Everything the user may do, for the frontend to draw menus and guard routes. Admins get every module and operation. */
  async getPermissionStore(userDetails: IUserDetails): Promise<IPermissionStore> {
    if (userDetails.userType === EUserRole.ADMIN) {
      return { isAdmin: true, permissions: Object.entries(ROLE_MODULE_OPERATIONS).map(([module, operations]) => ({ module: module as ERoleModules, operations })) };
    }

    const granted = userDetails.roleId ? await this.rolePermissions.find({ where: { roleId: userDetails.roleId } }) : [];

    return { isAdmin: false, permissions: this.groupByModule(granted) };
  }

  /** Rows of role_permissions as [{ module, operations }], in the module order of ROLE_MODULE_OPERATIONS. */
  groupByModule(rows: Pick<RolePermission, 'module' | 'operation'>[]): IModulePermission[] {
    const byModule = new Map<ERoleModules, ERoleOperations[]>();
    rows.forEach(r => byModule.set(r.module, [...(byModule.get(r.module) ?? []), r.operation]));

    return (Object.keys(ROLE_MODULE_OPERATIONS) as ERoleModules[]).filter(m => byModule.has(m)).map(module => ({ module, operations: ROLE_MODULE_OPERATIONS[module].filter(o => byModule.get(module).includes(o)) }));
  }
}
