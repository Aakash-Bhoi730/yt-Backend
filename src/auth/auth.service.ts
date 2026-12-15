import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { CommonConstants } from '../common/constants/common.constant';
import { IUserDetails } from '../common/models/common.model';
import { EUserStatus } from '../common/utilities/db.utils';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { User } from '../entities/user.entity';
import { ITokenPayload } from '../interface/auth.interface';

/** Hash of a throwaway string, compared against when the email is unknown so both failures take the same time. */
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', CommonConstants.BCRYPT_ROUNDS);

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string): Promise<{ accessToken: string; user: User }> {
    const found = await this.users
      .createQueryBuilder('user')
      .addSelect(['user.password', 'user.tokenVersion'])
      .where('user.email = :email', { email: email.trim().toLowerCase() })
      .getOne();

    const matches = await bcrypt.compare(password, found?.password ?? DUMMY_HASH);
    if (!found || !matches || found.status !== EUserStatus.ACTIVE) throw new UnauthorizedException(responseMessage.invalidCredentials());

    await this.users.update(found.id, { lastLoginAt: new Date() });
    const user = await this.users.findOneByOrFail({ id: found.id });

    return { accessToken: await this.signToken(user.id, found.tokenVersion), user };
  }

  /** Signs the user out of every device. */
  async logout(userDetails: IUserDetails): Promise<void> {
    await this.users.increment({ id: userDetails.userId }, 'tokenVersion', 1);
  }

  /** Other sessions stop working; the caller gets a fresh token so this one carries on. */
  async changePassword(userDetails: IUserDetails, currentPassword: string, newPassword: string): Promise<{ accessToken: string }> {
    const found = await this.users.createQueryBuilder('user').addSelect(['user.password', 'user.tokenVersion']).where('user.id = :id', { id: userDetails.userId }).getOneOrFail();
    if (!(await bcrypt.compare(currentPassword, found.password))) throw new BadRequestException(responseMessage.currentPasswordWrong());
    if (currentPassword === newPassword) throw new BadRequestException(responseMessage.passwordSameAsCurrent());

    await this.users.update(found.id, { password: await bcrypt.hash(newPassword, CommonConstants.BCRYPT_ROUNDS), tokenVersion: () => '`tokenVersion` + 1' });

    return { accessToken: await this.signToken(found.id, found.tokenVersion + 1) };
  }

  async updateProfile(userDetails: IUserDetails, fullName: string): Promise<User> {
    await this.users.update(userDetails.userId, { fullName: fullName.trim() });

    return this.users.findOneByOrFail({ id: userDetails.userId });
  }

  findMe(userDetails: IUserDetails): Promise<User> {
    return this.users.findOneByOrFail({ id: userDetails.userId });
  }

  private signToken(userId: number, tokenVersion: number): Promise<string> {
    const payload: ITokenPayload = { sub: userId, tokenVersion };

    return this.jwt.signAsync(payload);
  }
}
