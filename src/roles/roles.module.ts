import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from '../entities/role.entity';
import { RolePermission } from '../entities/rolePermission.entity';
import { User } from '../entities/user.entity';
import { PermissionModule } from '../permission/permission.module';
import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';

@Module({
  imports: [TypeOrmModule.forFeature([Role, RolePermission, User]), PermissionModule],
  controllers: [RolesController],
  providers: [RolesService],
})
export class RolesModule {}
