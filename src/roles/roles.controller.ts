import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { AdminPermissionGuard } from '../guards/admin-permission.guard';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';
import { RolesService } from './roles.service';

@Controller('roles')
@ApiBearerAuth('authorization')
@UseGuards(AdminPermissionGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get('modules')
  getModules() {
    return { data: this.rolesService.getModules(), message: responseMessage.fetchMessage('Modules') };
  }

  @Get()
  async findAll() {
    const data = await this.rolesService.findAll();
    return { data, message: responseMessage.fetchMessage('Roles') };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.rolesService.findOne(id);
    return { data, message: responseMessage.fetchMessage('Role') };
  }

  @Post()
  async create(@Body() dto: CreateRoleDto) {
    const data = await this.rolesService.create(dto);
    return { data, message: responseMessage.addMessage('Role') };
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoleDto) {
    const data = await this.rolesService.update(id, dto);
    return { data, message: responseMessage.updateMessage('Role') };
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.rolesService.remove(id);
    return { message: responseMessage.deleteMessage('Role') };
  }
}
