import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { EUserRole, EUserStatus } from '../common/utilities/db.utils';
import { User } from '../entities/user.entity';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  /** Active users by default (assignee pickers); `all` includes deactivated ones. */
  findAll(all = false): Promise<User[]> {
    return this.users.find({ where: all ? {} : { status: EUserStatus.ACTIVE }, order: { fullName: 'ASC' } });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.users.findOneBy({ id });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async create(dto: CreateUserDto): Promise<User> {
    const email = dto.email.trim().toLowerCase();
    if (await this.users.existsBy({ email })) throw new ConflictException('A user with this email already exists');

    const created = await this.users.save(
      this.users.create({ fullName: dto.fullName.trim(), email, password: await bcrypt.hash(dto.password, 10), role: dto.role ?? EUserRole.MEMBER }),
    );
    return this.findOne(created.id);
  }

  async update(id: number, dto: UpdateUserDto, actor: User): Promise<User> {
    const user = await this.findOne(id);
    // Only admins reach this route, so the last admin cannot lock themselves out.
    if (id === actor.id && ((dto.status && dto.status !== EUserStatus.ACTIVE) || (dto.role && dto.role !== EUserRole.ADMIN))) {
      throw new BadRequestException('You cannot deactivate or demote yourself');
    }

    if (dto.fullName !== undefined) user.fullName = dto.fullName.trim();
    if (dto.role !== undefined) user.role = dto.role;
    if (dto.status !== undefined) user.status = dto.status;
    await this.users.save(user);

    // Written with a plain update: both columns are hidden from normal reads. Other sessions of this user stop working.
    if (dto.password !== undefined) await this.users.update(id, { password: await bcrypt.hash(dto.password, 10), passwordChangedAt: new Date() });

    return this.findOne(id);
  }
}
