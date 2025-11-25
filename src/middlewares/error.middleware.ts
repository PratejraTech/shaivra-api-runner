import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import logger from "../utils/logger.util";
import { ENV } from "../config/env";

/**
 * Custom error class for application errors
 */
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Error handling middleware
 * Centralized error handling with proper status codes
 */
export default function errorMiddleware(
  err: Error | AppError | ZodError,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Log error
  logger.error("Error occurred:", {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    res.status(400).json({
      error: "Validation Error",
      message: "Invalid request data",
      details: err.errors.map((e) => ({
        path: e.path.join("."),
        message: e.message,
      })),
    });
    return;
  }

  // Handle application errors
  if (err instanceof AppError && err.isOperational) {
    res.status(err.statusCode).json({
      error: "Application Error",
      message: err.message,
    });
    return;
  }

  // Handle unknown errors
  res.status(500).json({
    error: "Internal Server Error",
    message: ENV.NODE_ENV === "production" ? "An error occurred" : err.message,
  });
}
