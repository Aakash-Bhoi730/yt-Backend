import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { DataSource, IsNull, MoreThan, Repository } from 'typeorm';
import { CommonConstants } from '../common/constants/common.constant';
import { MailerService } from '../common/service/mailer.service';
import { EUserStatus } from '../common/utilities/db.utils';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { PasswordResetToken } from '../entities/passwordResetToken.entity';
import { User } from '../entities/user.entity';

const TOKEN_TTL_MS = 60 * 60 * 1000;
/** A second request inside this window is ignored, so the form cannot be used to flood someone's inbox. */
const COOLDOWN_MS = 60 * 1000;
const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

@Injectable()
export class PasswordResetService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(PasswordResetToken) private readonly tokens: Repository<PasswordResetToken>,
    private readonly dataSource: DataSource,
    private readonly mailer: MailerService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Emails a reset link if the address belongs to an active user. It never says whether it did, so the form cannot be
   * used to find out which emails have accounts.
   */
  async request(email: string): Promise<void> {
    const user = await this.users.findOneBy({ email: email.trim().toLowerCase(), status: EUserStatus.ACTIVE });
    if (!user) return;

    if (await this.tokens.existsBy({ userId: user.id, createdAt: MoreThan(new Date(Date.now() - COOLDOWN_MS)) })) return;

    // Only the newest link works
    await this.tokens.update({ userId: user.id, usedAt: IsNull() }, { usedAt: new Date() });

    const token = randomBytes(32).toString('hex');
    await this.tokens.save(this.tokens.create({ userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + TOKEN_TTL_MS), usedAt: null }));

    const base = (this.config.get<string>('FRONTEND_URL') || 'http://localhost:4200').replace(/\/$/, '');
    const link = `${base}/reset-password?token=${token}`;
    const text = `Hi ${user.fullName},\n\nUse this link to choose a new password. It works once and expires in 1 hour:\n${link}\n\nIf you did not ask for this, you can ignore this email.`;
    await this.mailer.sendMail(user.email, CommonConstants.MailSubject.PASSWORD_RESET, text);
  }

  async reset(token: string, password: string): Promise<void> {
    const record = await this.tokens.findOneBy({ tokenHash: sha256(token), usedAt: IsNull(), expiresAt: MoreThan(new Date()) });
    if (!record) throw new BadRequestException(responseMessage.resetLinkInvalid());

    const user = await this.users.findOneBy({ id: record.userId, status: EUserStatus.ACTIVE });
    if (!user) throw new BadRequestException(responseMessage.resetLinkInvalid());

    const hash = await bcrypt.hash(password, CommonConstants.BCRYPT_ROUNDS);

    await this.dataSource.transaction(async em => {
      // The conditional update is the lock: of two simultaneous uses of one link, only one sees affected = 1.
      const consumed = await em.update(PasswordResetToken, { id: record.id, usedAt: IsNull() }, { usedAt: new Date() });
      if (!consumed.affected) throw new BadRequestException(responseMessage.resetLinkInvalid());

      await em.update(User, user.id, { password: hash, tokenVersion: () => '`tokenVersion` + 1' });
      await em.update(PasswordResetToken, { userId: user.id, usedAt: IsNull() }, { usedAt: new Date() });
    });
  }
}
