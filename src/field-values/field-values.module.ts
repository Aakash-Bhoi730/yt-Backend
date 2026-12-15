import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FieldValue } from '../entities/fieldValue.entity';
import { FieldValuesController } from './field-values.controller';
import { FieldValuesService } from './field-values.service';

@Module({
  imports: [TypeOrmModule.forFeature([FieldValue])],
  controllers: [FieldValuesController],
  providers: [FieldValuesService],
})
export class FieldValuesModule {}
