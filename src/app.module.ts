import { Module, ModuleMetadata } from '@nestjs/common';
import AppControllers from './Controllers/export';
import AppService from './Services/export';
import DBModule, { Features } from './Database/export';

@Module({
  imports: [DBModule, ...Features],
  controllers: AppControllers,
  providers: AppService,
})

export class AppModule {}
