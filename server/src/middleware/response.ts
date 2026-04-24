import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

declare global {
  namespace Express {
    interface Response {
      success<T>(data: T, message?: string): Response;
      error(message: string, code?: number): Response;
    }
  }
}

export function responseMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.success = function <T>(data: T, message: string = 'success'): Response {
    const response: ApiResponse<T> = {
      code: 0,
      message,
      data
    };
    return res.json(response);
  };

  res.error = function (message: string = 'error', code: number = -1): Response {
    const response: ApiResponse<null> = {
      code,
      message,
      data: null
    };
    return res.json(response);
  };

  next();
}
