import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import ormConfig from './config/orm.config';
import { FieldValuesModule } from './field-values/field-values.module';
import { IssuesModule } from './issues/issues.module';
import { ProjectsModule } from './projects/projects.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), TypeOrmModule.forRoot(ormConfig()), AuthModule, UsersModule, ProjectsModule, IssuesModule, FieldValuesModule],
  controllers: [AppController],
})
export class AppModule {}
