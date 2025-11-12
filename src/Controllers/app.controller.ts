import { Controller, Get } from '@nestjs/common';
import { AppService } from '../Services/app.service';

// generic controller

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
