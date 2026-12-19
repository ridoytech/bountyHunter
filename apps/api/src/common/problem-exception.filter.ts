import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import type { Request, Response } from "express";

@Catch()
export class ProblemExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let title = "Internal Server Error";
    let detail = "An unexpected error occurred. Please try again.";

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === "string") {
        detail = res;
        title = exception.name;
      } else if (typeof res === "object" && res !== null) {
        const obj = res as Record<string, unknown>;
        title = typeof obj.error === "string" ? obj.error : exception.name;
        detail = Array.isArray(obj.message)
          ? obj.message.join("; ")
          : typeof obj.message === "string"
            ? obj.message
            : exception.message;
      }
    }

    response.status(status).json({
      type: `https://httpstatuses.com/${status}`,
      title,
      status,
      detail,
      instance: request.url,
    });
  }
}
