import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { BusinessException } from '../interfaces/exception.interface';
import { HTTP_STATUS_TO_RESPONSE_CODE_MAP, ResponseCode } from '../constants/api_response_code';
import { ApiErrorResponse } from '../interfaces/api_response.interface';

const PG_ERROR_MESSAGE_MAP: Record<string, string> = {
  '23503': '该记录有关联数据（如测评、处方、住院证等），请先删除关联记录',
  '23505': '数据已存在，请勿重复提交',
  '23502': '必填字段不能为空',
  '22P02': '参数格式错误',
  '42501': '权限不足，无法执行该操作',
  '42P01': '数据表不存在，请联系系统管理员',
  '53300': '数据库连接繁忙，请稍后重试',
  '57014': '查询超时，请稍后重试',
};

function extractPostgresErrorCode(error: unknown): string | undefined {
  let current: unknown = error;
  for (let depth = 0; depth < 6 && current && typeof current === 'object'; depth += 1) {
    const { code, cause } = current as { code?: unknown; cause?: unknown };
    if (typeof code === 'string' && /^[0-9A-Z]{5}$/.test(code)) return code;
    current = cause;
  }
  return undefined;
}

function getPgErrorMessage(code: string): string {
  return PG_ERROR_MESSAGE_MAP[code] ?? `操作失败，请稍后重试（${code}）`;
}

// 全局异常过滤器，用于捕获所有未处理的异常
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    
    if (response.headersSent) {
      return;
    }

    if (!(exception instanceof HttpException) && !(exception instanceof BusinessException)) {
      const err = exception as Error;
      this.logger.error(`未捕获异常: ${err.message || String(exception)}\n${err.stack || '无栈信息'}`);
    }

    let errorResponse: Omit<ApiErrorResponse, 'httpStatus'>;
    let httpStatus: HttpStatus;

    if (exception instanceof BusinessException) {
      // 业务异常
      httpStatus = exception.httpStatus;
      errorResponse = {
        error: {
          code: exception.code,
          message: exception.message,
          details: exception.details,
          fieldErrors: exception.fieldErrors,
          timestamp: Date.now(),
        },
      };
    } else if (exception instanceof HttpException) {
      // HTTP异常
      httpStatus = exception.getStatus() as HttpStatus;
      const exceptionResponse = exception.getResponse();

      errorResponse = {
        error: {
          code: HTTP_STATUS_TO_RESPONSE_CODE_MAP[httpStatus],
          message: typeof exceptionResponse === 'string' ? exceptionResponse : exception.message,
          details: typeof exceptionResponse === 'object' ? JSON.stringify(exceptionResponse) : undefined,
          timestamp: Date.now(),
        },
      };
    } else if (
      typeof exception === 'object' &&
      exception !== null &&
      (exception as { code?: unknown }).code === '22P02'
    ) {
      // Postgres invalid_text_representation：路径/查询参数与列类型不匹配（最常见是非法 UUID）
      // 与「合法 UUID 但记录不存在」走同一条 not-found 语义，避免 500 噪声
      httpStatus = HttpStatus.NOT_FOUND;
      errorResponse = {
        error: {
          code: ResponseCode.NOT_FOUND,
          message: '资源不存在',
          timestamp: Date.now(),
        },
      };
    } else {
      // 未知异常：数据库原始错误禁止透到前端
      const rawMessage = (exception as Error).message || '';
      let message = '服务器内部错误';
      const pgCode = extractPostgresErrorCode(exception);
      if (pgCode) {
        message = getPgErrorMessage(pgCode);
      } else if (rawMessage.startsWith('Failed query:')) {
        message = '操作失败，请稍后重试';
      } else if (rawMessage) {
        message = rawMessage.length > 200 ? rawMessage.slice(0, 200) + '...' : rawMessage;
      }

      httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
      errorResponse = {
        error: {
          code: ResponseCode.INTERNAL_ERROR,
          message,
          timestamp: Date.now(),
        },
      };
    }

    response.status(httpStatus).json(errorResponse);
  }
}
