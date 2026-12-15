import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { EUserStatus } from '../common/utilities/db.utils';
import { User } from '../entities/user.entity';

/** Hash of a throwaway string, compared against when the email is unknown so both failures take the same time. */
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string): Promise<{ accessToken: string; user: User }> {
    const found = await this.users.createQueryBuilder('user').addSelect('user.password').where('user.email = :email', { email: email.trim().toLowerCase() }).getOne();

    const matches = await bcrypt.compare(password, found?.password ?? DUMMY_HASH);
    if (!found || !matches || found.status !== EUserStatus.ACTIVE) throw new UnauthorizedException('Invalid email or password');

    await this.users.update(found.id, { lastLoginAt: new Date() });
    const user = await this.users.findOneByOrFail({ id: found.id });

    return { accessToken: await this.jwt.signAsync({ sub: user.id }), user };
  }

  /** Other sessions stop working; the caller gets a fresh token so this one carries on. */
  async changePassword(user: User, currentPassword: string, newPassword: string): Promise<{ accessToken: string }> {
    const withHash = await this.users.createQueryBuilder('user').addSelect('user.password').where('user.id = :id', { id: user.id }).getOneOrFail();
    if (!(await bcrypt.compare(currentPassword, withHash.password))) throw new BadRequestException('Current password is incorrect');
    if (currentPassword === newPassword) throw new BadRequestException('Choose a password different from the current one');

    await this.users.update(user.id, { password: await bcrypt.hash(newPassword, 10), passwordChangedAt: new Date() });

    return { accessToken: await this.jwt.signAsync({ sub: user.id }) };
  }

  async updateProfile(user: User, fullName: string): Promise<User> {
    await this.users.update(user.id, { fullName: fullName.trim() });

    return this.users.findOneByOrFail({ id: user.id });
  }
}
