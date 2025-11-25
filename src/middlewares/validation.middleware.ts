import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";
import { AppError } from "./error.middleware";

/**
 * Validation middleware factory
 * Creates middleware to validate request body against a Zod schema
 */
export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validated = schema.parse(req.body);
      req.body = validated;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(error); // Pass to error middleware
      } else {
        next(new AppError("Validation failed", 400));
      }
    }
  };
}

/**
 * Validation middleware factory for query parameters
 */
export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validated = schema.parse(req.query);
      req.query = validated as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(error); // Pass to error middleware
      } else {
        next(new AppError("Query validation failed", 400));
      }
    }
  };
}

/**
 * Validation middleware factory for route parameters
 */
export function validateParams(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validated = schema.parse(req.params);
      req.params = validated as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(error); // Pass to error middleware
      } else {
        next(new AppError("Parameter validation failed", 400));
      }
    }
  };
}
