import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): Response {
  console.error(`[Error] ${new Date().toISOString()} - ${err.message}`, err.stack);

  const statusCode = (err as any).statusCode || 500;
  const response: ApiResponse<null> = {
    code: statusCode,
    message: err.message || 'Internal Server Error',
    data: null
  };

  return res.status(statusCode).json(response);
}
