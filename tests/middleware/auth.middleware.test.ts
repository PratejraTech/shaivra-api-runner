import { Request, Response, NextFunction } from "express";
import { authenticateWebhook } from "../../src/middlewares/auth.middleware";
import { ENV } from "../../src/config/env";

describe("Auth Middleware", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockRequest = {
      headers: {},
      body: {},
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    nextFunction = jest.fn();
  });

  it("should pass with valid x-api-key header", async () => {
    mockRequest.headers = {
      "x-api-key": ENV.WEBHOOK_SECRET,
    };

    await authenticateWebhook(
      mockRequest as Request,
      mockResponse as Response,
      nextFunction
    );

    expect(nextFunction).toHaveBeenCalled();
    expect(mockResponse.status).not.toHaveBeenCalled();
  });

  it("should reject missing x-api-key header", async () => {
    mockRequest.headers = {};

    await authenticateWebhook(
      mockRequest as Request,
      mockResponse as Response,
      nextFunction
    );

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(nextFunction).not.toHaveBeenCalled();
  });

  it("should reject invalid x-api-key header", async () => {
    mockRequest.headers = {
      "x-api-key": "invalid-secret",
    };

    await authenticateWebhook(
      mockRequest as Request,
      mockResponse as Response,
      nextFunction
    );

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(nextFunction).not.toHaveBeenCalled();
  });
});

