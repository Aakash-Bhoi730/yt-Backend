import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ROLE_MODULE_OPERATIONS } from '../common/constants/common.constant';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { Role } from '../entities/role.entity';
import { RolePermission } from '../entities/rolePermission.entity';
import { User } from '../entities/user.entity';
import { IModulePermission } from '../interface/permission.interface';
import { IRoleDetails } from '../interface/role.interface';
import { PermissionService } from '../permission/permission.service';
import { CreateRoleDto, RolePermissionDto, UpdateRoleDto } from './dto/role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role) private readonly roles: Repository<Role>,
    @InjectRepository(RolePermission) private readonly rolePermissions: Repository<RolePermission>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly permissionService: PermissionService,
    private readonly dataSource: DataSource,
  ) {}

  /** The modules and operations a role can be given, for drawing the permission grid. */
  getModules(): IModulePermission[] {
    return Object.entries(ROLE_MODULE_OPERATIONS).map(([module, operations]) => ({ module: module as IModulePermission['module'], operations }));
  }

  async findAll(): Promise<IRoleDetails[]> {
    const [roles, permissions, counts] = await Promise.all([
      this.roles.find({ order: { isSystem: 'DESC', name: 'ASC' } }),
      this.rolePermissions.find(),
      this.users.createQueryBuilder('user').select('user.roleId', 'roleId').addSelect('COUNT(*)', 'total').where('user.roleId IS NOT NULL').groupBy('user.roleId').getRawMany<{ roleId: number; total: string }>(),
    ]);
    const userCount = new Map(counts.map(c => [Number(c.roleId), Number(c.total)]));

    return roles.map(role => this.toDetails(role, permissions.filter(p => p.roleId === role.id), userCount.get(role.id) ?? 0));
  }

  async findOne(id: number): Promise<IRoleDetails> {
    const role = await this.roles.findOneBy({ id });
    if (!role) throw new NotFoundException(responseMessage.notFoundMessage('Role'));

    const [permissions, userCount] = await Promise.all([this.rolePermissions.findBy({ roleId: id }), this.users.countBy({ roleId: id })]);
    return this.toDetails(role, permissions, userCount);
  }

  async create(dto: CreateRoleDto): Promise<IRoleDetails> {
    const name = dto.name.trim();
    if (await this.roles.existsBy({ name })) throw new ConflictException(responseMessage.alreadyExists('Role'));
    const rows = this.toRows(dto.permissions);

    const id = await this.dataSource.transaction(async manager => {
      const role = await manager.save(manager.create(Role, { name, description: dto.description?.trim() || null }));
      await manager.save(rows.map(row => manager.create(RolePermission, { ...row, roleId: role.id })));
      return role.id;
    });

    return this.findOne(id);
  }

  async update(id: number, dto: UpdateRoleDto): Promise<IRoleDetails> {
    const role = await this.roles.findOneBy({ id });
    if (!role) throw new NotFoundException(responseMessage.notFoundMessage('Role'));

    const name = dto.name?.trim();
    if (name !== undefined && name !== role.name) {
      if (role.isSystem) throw new BadRequestException(responseMessage.systemRoleLocked());
      if (await this.roles.existsBy({ name })) throw new ConflictException(responseMessage.alreadyExists('Role'));
      role.name = name;
    }
    if (dto.description !== undefined) role.description = dto.description.trim() || null;
    const rows = dto.permissions && this.toRows(dto.permissions);

    await this.dataSource.transaction(async manager => {
      await manager.save(role);
      if (rows) {
        await manager.delete(RolePermission, { roleId: id });
        await manager.save(rows.map(row => manager.create(RolePermission, { ...row, roleId: id })));
      }
    });

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const role = await this.roles.findOneBy({ id });
    if (!role) throw new NotFoundException(responseMessage.notFoundMessage('Role'));
    if (role.isSystem) throw new BadRequestException(responseMessage.systemRoleLocked());
    if (await this.users.existsBy({ roleId: id })) throw new ConflictException(responseMessage.roleInUse());

    await this.roles.delete(id);
  }

  /** Checks every operation is valid for its module and flattens the grid into table rows. */
  private toRows(permissions: RolePermissionDto[]): Pick<RolePermission, 'module' | 'operation'>[] {
    const modules = permissions.map(p => p.module);
    if (new Set(modules).size !== modules.length) throw new BadRequestException('Each module can only be listed once');

    return permissions.flatMap(({ module, operations }) => {
      const invalid = operations.filter(o => !ROLE_MODULE_OPERATIONS[module].includes(o));
      if (invalid.length) throw new BadRequestException(`${module} does not have: ${invalid.join(', ')}`);
      return operations.map(operation => ({ module, operation }));
    });
  }

  private toDetails(role: Role, permissions: RolePermission[], userCount: number): IRoleDetails {
    return { id: role.id, name: role.name, description: role.description, isSystem: role.isSystem, userCount, permissions: this.permissionService.groupByModule(permissions) };
  }
}
