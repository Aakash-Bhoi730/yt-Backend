import { Controller, Get, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { ExtendedRequest } from '../middleware/verify-token.middleware';
import { PermissionService } from './permission.service';

@Controller('permission')
@ApiBearerAuth('authorization')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Get('me')
  async myPermissions(@Req() req: ExtendedRequest) {
    const data = await this.permissionService.getPermissionStore(req.userDetails);
    return { data, message: responseMessage.fetchMessage('Permissions') };
  }
}
