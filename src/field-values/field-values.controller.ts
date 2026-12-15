import { Body, Controller, Get, ParseEnumPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { RolePermission } from '../common/decorator/role-permission.decorator';
import { EFieldKind, ERoleModules, ERoleOperations } from '../common/utilities/db.utils';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { PermissionGuard } from '../guards/permission.guard';
import { IRequiredPermission } from '../interface/permission.interface';
import { CreateFieldValueDto } from './dto/field-value.dto';
import { FieldValuesService } from './field-values.service';

const permission = (operation: ERoleOperations): IRequiredPermission[] => [{ module: ERoleModules.FIELD_VALUES, operation }];

@Controller('field-values')
@ApiBearerAuth('authorization')
@UseGuards(PermissionGuard)
export class FieldValuesController {
  constructor(private readonly fieldValuesService: FieldValuesService) {}

  /** Issue screens need the lists whoever can see issues, so reading is allowed with either permission. */
  @Get()
  @RolePermission([...permission(ERoleOperations.ENABLE), { module: ERoleModules.ISSUES, operation: ERoleOperations.ENABLE }])
  async findAll(@Query('kind', new ParseEnumPipe(EFieldKind, { optional: true })) kind?: EFieldKind) {
    const data = await this.fieldValuesService.findAll(kind);
    return { data, message: responseMessage.fetchMessage('Field values') };
  }

  @Post()
  @RolePermission(permission(ERoleOperations.ADD))
  async create(@Body() dto: CreateFieldValueDto) {
    const data = await this.fieldValuesService.create(dto);
    return { data, message: responseMessage.addMessage('Field value') };
  }
}
