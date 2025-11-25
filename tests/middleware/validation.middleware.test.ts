import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { validate } from "../../src/middlewares/validation.middleware";

describe("Validation Middleware", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockRequest = {
      body: {},
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    nextFunction = jest.fn();
  });

  it("should pass valid payload", () => {
    const schema = z.object({
      name: z.string(),
      age: z.number(),
    });

    mockRequest.body = { name: "John", age: 30 };

    validate(schema)(
      mockRequest as Request,
      mockResponse as Response,
      nextFunction
    );

    expect(nextFunction).toHaveBeenCalled();
    expect(mockResponse.status).not.toHaveBeenCalled();
  });

  it("should reject invalid payload with 400", () => {
    const schema = z.object({
      name: z.string(),
      age: z.number(),
    });

    mockRequest.body = { name: "John" }; // Missing age

    validate(schema)(
      mockRequest as Request,
      mockResponse as Response,
      nextFunction
    );

    expect(mockResponse.status).toHaveBeenCalledWith(400);
    expect(nextFunction).not.toHaveBeenCalled();
  });

  it("should return error details in response", () => {
    const schema = z.object({
      name: z.string(),
      age: z.number(),
    });

    mockRequest.body = { name: "John" };

    validate(schema)(
      mockRequest as Request,
      mockResponse as Response,
      nextFunction
    );

    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "fail",
        message: "Validation failed",
        errors: expect.any(Array),
      })
    );
  });
});

