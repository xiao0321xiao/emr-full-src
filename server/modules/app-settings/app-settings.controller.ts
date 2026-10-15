import { Controller, Get } from '@nestjs/common';
import { AppSettingsService } from './app-settings.service';
import type { PublicSettingsResponse } from '@shared/api.interface';

@Controller('api/app-settings')
export class AppSettingsController {
  constructor(private readonly appSettingsService: AppSettingsService) {}

  @Get('public')
  async getPublicSettings(): Promise<PublicSettingsResponse> {
    return this.appSettingsService.getPublicSettings();
  }
}
