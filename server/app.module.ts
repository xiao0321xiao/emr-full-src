process.env.BODY_SIZE_LIMIT = '50mb';

import { APP_FILTER } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { PlatformModule } from '@lark-apaas/fullstack-nestjs-core';

import { GlobalExceptionFilter } from './common/filters/exception.filter';
import { ViewModule } from './modules/view/view.module';
import { AssessmentModule } from './modules/assessment/assessment.module';
import { AdminModule } from './modules/admin/admin.module';
import { UsersModule } from './modules/users/users.module';
 import { MailModule } from './modules/mail/mail.module';
 import { AppSettingsModule } from './modules/app-settings/app-settings.module';
import { ClinicModule } from './modules/clinic/clinic.module';
import { HisModule } from './modules/his/his.module';
import { EmrDocsModule } from './modules/emr-docs/emr-docs.module';
import { SyncModule } from './modules/sync/sync.module';
import { DbHealthModule } from './modules/db-health/db-health.module';
import { SharedModule } from './modules/shared/shared.module';
import { AiModule } from './modules/ai/ai.module';
import { PortalModule } from './modules/portal/portal.module';
import { PatientPortalModule } from './modules/patient-portal/patient-portal.module';

@Module({
  imports: [
    // 平台 Module，提供平台能力
    PlatformModule.forRoot({
      csrfRoutes: [
        '/api/admin/*',
        '/api/app-settings/*',
        '/api/clinic/*',
        '/api/debug/*',
        '/api/emr-docs/*',
        '/api/hello/*',
        '/api/his/*',
        '/api/shared/*',
        '/api/tasks/*',
        '/api/users/*',
      ],
    }),
    // ====== @route-section: business-modules START ======
    AssessmentModule,
    AdminModule,
     UsersModule,
     MailModule,
     AppSettingsModule,
     ClinicModule,
    HisModule,
    EmrDocsModule,
    SyncModule,
    DbHealthModule,
    SharedModule,
    AiModule,
    PortalModule,
    PatientPortalModule,
    // ====== @route-section: business-modules END ======

    // ⚠️ @route-order: last
    // ViewModule is the fallback route module, must be registered last.
    ViewModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}

