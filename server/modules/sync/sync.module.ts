import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { SyncController } from './sync.controller';
import { SyncService } from './sync.service';
import type { Request, Response, NextFunction } from 'express';

const SYNC_TOKEN = 'sync_emr_2026';

/**
 * Token 校验中间件。
 * 读取 x-sync-token 请求头，不等于 sync_emr_2026 则返回 401。
 */
function syncTokenMiddleware(req: Request, res: Response, next: NextFunction): void {
  const token = req.headers['x-sync-token'];
  if (token !== SYNC_TOKEN) {
    res.status(401).json({ ok: false, error: 'invalid token' });
    return;
  }
  next();
}

@Module({
  controllers: [SyncController],
  providers: [SyncService],
  exports: [SyncService],
})
export class SyncModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(syncTokenMiddleware).forRoutes(SyncController);
  }
}
