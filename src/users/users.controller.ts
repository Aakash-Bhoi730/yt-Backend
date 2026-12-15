import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { EUserRole } from '../common/utilities/db.utils';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { AdminPermissionGuard } from '../guards/admin-permission.guard';
import { ExtendedRequest } from '../middleware/verify-token.middleware';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { UsersService } from './users.service';

@Controller('users')
@ApiBearerAuth('authorization')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /** Open to every signed-in user: pickers need the list. Only admins can ask for deactivated users too. */
  @Get()
  async findAll(@Req() req: ExtendedRequest, @Query('all') all?: string) {
    const data = await this.usersService.findAll(all === 'true' && req.userDetails.userType === EUserRole.ADMIN);
    return { data, message: responseMessage.fetchMessage('Users') };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.usersService.findOne(id);
    return { data, message: responseMessage.fetchMessage('User') };
  }

  @Post()
  @UseGuards(AdminPermissionGuard)
  async create(@Body() dto: CreateUserDto) {
    const data = await this.usersService.create(dto);
    return { data, message: responseMessage.addMessage('User') };
  }

  @Patch(':id')
  @UseGuards(AdminPermissionGuard)
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto, @Req() req: ExtendedRequest) {
    const data = await this.usersService.update(id, dto, req.userDetails);
    return { data, message: responseMessage.updateMessage('User') };
  }
}
