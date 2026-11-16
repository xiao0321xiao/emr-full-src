import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { SharedController } from './shared.controller';
import { SharedService } from './shared.service';
import { SharedTokenService } from './shared-token.service';
import { SharedCorsMiddleware } from './shared-cors.middleware';

@Module({
  controllers: [SharedController],
  providers: [SharedService, SharedTokenService],
  exports: [SharedService, SharedTokenService],
})
export class SharedModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(SharedCorsMiddleware)
      .forRoutes({ path: 'api/shared/*', method: RequestMethod.ALL });
  }
}
