import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import { PermissionModule } from '../permission/permission.module';
import { UsersModule } from '../users/users.module';

/** Re-exports what the token middleware and the guards need, so any module can import one thing. */
@Module({
  imports: [
    UsersModule,
    PermissionModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.get<string>('JWT_SECRET');
        if (!secret) throw new Error('JWT_SECRET is not set');
        return { secret, signOptions: { expiresIn: (config.get<string>('JWT_EXPIRES_IN') || '7d') as JwtSignOptions['expiresIn'] } };
      },
    }),
  ],
  exports: [UsersModule, PermissionModule, JwtModule],
})
export class SharedModule {}
