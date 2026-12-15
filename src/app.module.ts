import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { PUBLIC_ROUTES } from './common/constants/common.constant';
import ormConfig from './config/orm.config';
import { FieldValuesModule } from './field-values/field-values.module';
import { IssuesModule } from './issues/issues.module';
import { VerifyTokenMiddleware } from './middleware/verify-token.middleware';
import { PermissionModule } from './permission/permission.module';
import { ProjectsModule } from './projects/projects.module';
import { RolesModule } from './roles/roles.module';
import { SharedModule } from './shared/shared.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(ormConfig()),
    // No more than 100 calls a minute per IP; login and password routes set a lower limit of their own.
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60000, limit: 100 }]),
    SharedModule,
    AuthModule,
    UsersModule,
    RolesModule,
    PermissionModule,
    ProjectsModule,
    IssuesModule,
    FieldValuesModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule implements NestModule {
  /** Secure by default: every route needs a valid token unless it is listed in PUBLIC_ROUTES. */
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(VerifyTokenMiddleware)
      .exclude(...PUBLIC_ROUTES)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
