import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MailerService } from '../common/service/mailer.service';
import { PasswordResetToken } from '../entities/passwordResetToken.entity';
import { User } from '../entities/user.entity';
import { SharedModule } from '../shared/shared.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PasswordResetService } from './password-reset.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, PasswordResetToken]), SharedModule],
  controllers: [AuthController],
  providers: [AuthService, PasswordResetService, MailerService],
})
export class AuthModule {}
