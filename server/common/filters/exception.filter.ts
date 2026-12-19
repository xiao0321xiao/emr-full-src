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
  '53300': '数据库繁忙，请稍后再试',
  '57014': '查询超时，请稍后重试',
};

// 判断是否为连接池耗尽类错误（SQLSTATE 53300 或消息关键词匹配）
function isConnectionExhaustedError(code: string | undefined, message: string): boolean {
  if (code === '53300') return true;
  const lower = message.toLowerCase();
  return lower.includes('remaining connection slots') ||
    lower.includes('too many connections') ||
    lower.includes('connection pool exhausted') ||
    lower.includes('no more connections');
}

// 判断是否包含原始 SQL/查询失败的泄露痕迹
function containsRawSql(message: string): boolean {
  const lower = message.toLowerCase();
  return lower.includes('failed query:') ||
    lower.includes('sql query:') ||
    lower.includes('syntax error at or near') ||
    lower.includes('relation "') ||
    lower.includes('column "') ||
    lower.includes('postgres') ||
    lower.startsWith('select ') ||
    lower.startsWith('insert ') ||
    lower.startsWith('update ') ||
    lower.startsWith('delete ');
}

// 安全截断错误消息，防止堆栈泄露
function safeMessage(message: string, maxLen: number = 100): string {
  if (!message) return '操作失败，请稍后重试';
  const singleLine = message.replace(/\s+/g, ' ').trim();
  // 含堆栈特征直接替换
  if (singleLine.includes(' at ') && /:\d+:\d+/.test(singleLine)) {
    return '操作失败，请稍后重试';
  }
  return singleLine.length > maxLen ? singleLine.slice(0, maxLen) + '...' : singleLine;
}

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
  return PG_ERROR_MESSAGE_MAP[code] ?? '操作失败，请稍后重试';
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

    let fullErrorDetail = '';
    if (!(exception instanceof HttpException) && !(exception instanceof BusinessException)) {
      const err = exception as Error;
      const detail = err?.stack || err?.message || String(exception);
      fullErrorDetail = detail;
      this.logger.error(`未捕获异常: ${err?.message || String(exception)}`, err?.stack || '无栈信息');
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

      // 参数校验（class-validator）抛出的是 { message: string[] | string, error, statusCode }
      // 直接取 exception.message 会退化成 "Bad Request Exception"，前端看不到真实原因
      let resolvedMessage: string = typeof exceptionResponse === 'string' ? exceptionResponse : exception.message;
      if (exceptionResponse && typeof exceptionResponse === 'object') {
        const rawMsg = (exceptionResponse as { message?: unknown }).message;
        if (Array.isArray(rawMsg) && rawMsg.length > 0) {
          resolvedMessage = rawMsg.map((m) => String(m)).join('；');
        } else if (typeof rawMsg === 'string' && rawMsg.trim()) {
          resolvedMessage = rawMsg;
        }
      }

      errorResponse = {
        error: {
          code: HTTP_STATUS_TO_RESPONSE_CODE_MAP[httpStatus],
          message: resolvedMessage,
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
      // 未知异常：数据库原始错误 / SQL / 堆栈一律禁止透到前端
      const rawMessage = (exception as Error)?.message || '';
      const pgCode = extractPostgresErrorCode(exception);

      // 1. 连接池耗尽 → 503 + 中文提示
      if (isConnectionExhaustedError(pgCode, rawMessage)) {
        httpStatus = HttpStatus.SERVICE_UNAVAILABLE;
        errorResponse = {
          error: {
            code: ResponseCode.SERVICE_UNAVAILABLE,
            message: '数据库繁忙，请稍后再试',
            timestamp: Date.now(),
          },
        };
      } else if (pgCode) {
        // 2. 已知 PostgreSQL 错误码 → 中文映射
        const mapped = getPgErrorMessage(pgCode);
        httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
        errorResponse = {
          error: {
            code: ResponseCode.INTERNAL_ERROR,
            message: mapped,
            timestamp: Date.now(),
          },
        };
      } else if (containsRawSql(rawMessage)) {
        // 3. 含原始 SQL / 查询失败 → 统一中文兜底
        httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
        errorResponse = {
          error: {
            code: ResponseCode.INTERNAL_ERROR,
            message: '操作失败，请稍后重试',
            timestamp: Date.now(),
          },
        };
      } else {
        // 4. 其他未知异常 → 消息安全截断
        httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
        errorResponse = {
          error: {
            code: ResponseCode.INTERNAL_ERROR,
            message: rawMessage ? safeMessage(rawMessage, 100) : '服务器内部错误',
            timestamp: Date.now(),
          },
        };
      }
    }

    response.status(httpStatus).json(errorResponse);
  }
}
