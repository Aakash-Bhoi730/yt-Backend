import { Body, Controller, Get, HttpCode, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { ExtendedRequest } from '../middleware/verify-token.middleware';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto, ForgotPasswordDto, ResetPasswordDto, UpdateProfileDto } from './dto/password.dto';
import { PasswordResetService } from './password-reset.service';

/** Ten tries per five minutes per IP on the routes that can be guessed at, set apart from the app-wide default. */
const STRICT_LIMIT = { default: { limit: 10, ttl: 5 * 60 * 1000 } };

@Controller('auth')
@ApiBearerAuth('authorization')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly passwordResetService: PasswordResetService,
  ) {}

  @Post('login')
  @HttpCode(200)
  @Throttle(STRICT_LIMIT)
  async login(@Body() dto: LoginDto) {
    const data = await this.authService.login(dto.email, dto.password);
    return { data, message: responseMessage.login('User') };
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Req() req: ExtendedRequest) {
    await this.authService.logout(req.userDetails);
    return { message: responseMessage.logout('User') };
  }

  @Get('me')
  async me(@Req() req: ExtendedRequest) {
    const data = await this.authService.findMe(req.userDetails);
    return { data, message: responseMessage.fetchMessage('Profile') };
  }

  @Patch('me')
  async updateProfile(@Req() req: ExtendedRequest, @Body() dto: UpdateProfileDto) {
    const data = await this.authService.updateProfile(req.userDetails, dto.fullName);
    return { data, message: responseMessage.updateMessage('Profile') };
  }

  @Post('change-password')
  @HttpCode(200)
  @Throttle(STRICT_LIMIT)
  async changePassword(@Req() req: ExtendedRequest, @Body() dto: ChangePasswordDto) {
    const data = await this.authService.changePassword(req.userDetails, dto.currentPassword, dto.newPassword);
    return { data, message: responseMessage.updateMessage('Password') };
  }

  /** Always answers the same, whether or not the email has an account */
  @Post('forgot-password')
  @HttpCode(200)
  @Throttle(STRICT_LIMIT)
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    await this.passwordResetService.request(dto.email);
    return { message: responseMessage.passwordForgotRequested() };
  }

  @Post('reset-password')
  @HttpCode(200)
  @Throttle(STRICT_LIMIT)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.passwordResetService.reset(dto.token, dto.password);
    return { message: responseMessage.passwordResetDone() };
  }
}
