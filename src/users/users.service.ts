import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { CommonConstants, DEFAULT_ROLE_NAME } from '../common/constants/common.constant';
import { IUserDetails } from '../common/models/common.model';
import { EUserRole, EUserStatus } from '../common/utilities/db.utils';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { Role } from '../entities/role.entity';
import { User } from '../entities/user.entity';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Role) private readonly roles: Repository<Role>,
  ) {}

  /** What VerifyTokenMiddleware needs on every request. `tokenVersion` is hidden from normal reads, so it is asked for here. */
  findForAuth(id: number): Promise<User | null> {
    return this.users.findOne({ where: { id }, select: { id: true, fullName: true, role: true, roleId: true, status: true, tokenVersion: true } });
  }

  /** Active users by default (assignee pickers); `all` includes deactivated ones. */
  findAll(all = false): Promise<User[]> {
    return this.users.find({ where: all ? {} : { status: EUserStatus.ACTIVE }, order: { fullName: 'ASC' } });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.users.findOneBy({ id });
    if (!user) throw new NotFoundException(responseMessage.notFoundMessage('User'));
    return user;
  }

  async create(dto: CreateUserDto): Promise<User> {
    const email = dto.email.trim().toLowerCase();
    if (await this.users.existsBy({ email })) throw new ConflictException(responseMessage.alreadyExists('A user with this email'));

    const roleId = dto.roleId ?? (await this.roles.findOneBy({ name: DEFAULT_ROLE_NAME }))?.id ?? null;
    await this.assertRoleExists(roleId);

    const created = await this.users.save(
      this.users.create({ fullName: dto.fullName.trim(), email, password: await bcrypt.hash(dto.password, CommonConstants.BCRYPT_ROUNDS), role: dto.role ?? EUserRole.MEMBER, roleId }),
    );
    return this.findOne(created.id);
  }

  async update(id: number, dto: UpdateUserDto, userDetails: IUserDetails): Promise<User> {
    const user = await this.findOne(id);
    // Only admins reach this route, so the last admin cannot lock themselves out.
    if (id === userDetails.userId && ((dto.status && dto.status !== EUserStatus.ACTIVE) || (dto.role && dto.role !== EUserRole.ADMIN))) {
      throw new BadRequestException(responseMessage.cannotChangeOwnAccess());
    }

    if (dto.roleId !== undefined && dto.roleId !== user.roleId) {
      await this.assertRoleExists(dto.roleId);
      user.roleId = dto.roleId;
    }
    if (dto.fullName !== undefined) user.fullName = dto.fullName.trim();
    if (dto.role !== undefined) user.role = dto.role;
    if (dto.status !== undefined) user.status = dto.status;
    await this.users.save(user);

    // A plain update: the password column is hidden from normal reads. Bumping tokenVersion signs the user out everywhere.
    if (dto.password !== undefined) await this.users.update(id, { password: await bcrypt.hash(dto.password, CommonConstants.BCRYPT_ROUNDS), tokenVersion: () => '`tokenVersion` + 1' });

    return this.findOne(id);
  }

  private async assertRoleExists(roleId: number | null): Promise<void> {
    if (roleId !== null && !(await this.roles.existsBy({ id: roleId }))) throw new BadRequestException(responseMessage.notFoundMessage('Role'));
  }
}
