import { Body, Controller, Get, ParseEnumPipe, Post, Query } from '@nestjs/common';
import { EFieldKind } from '../common/utilities/db.utils';
import { CreateFieldValueDto } from './dto/field-value.dto';
import { FieldValuesService } from './field-values.service';

@Controller('field-values')
export class FieldValuesController {
  constructor(private readonly values: FieldValuesService) {}

  @Get()
  findAll(@Query('kind', new ParseEnumPipe(EFieldKind, { optional: true })) kind?: EFieldKind) {
    return this.values.findAll(kind);
  }

  @Post()
  create(@Body() dto: CreateFieldValueDto) {
    return this.values.create(dto);
  }
}
