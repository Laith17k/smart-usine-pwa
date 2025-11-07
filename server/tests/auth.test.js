import request from "supertest";
import { jest } from "@jest/globals";

const enqueueEmailJobMock = jest.fn();

const authServiceMock = {
  findUserByEmail: jest.fn(),
  createUser: jest.fn(),
  storeVerificationCode: jest.fn(),
  verifyAccount: jest.fn(),
  prepareLoginCode: jest.fn(),
  validateLoginCode: jest.fn(),
  generateAuthPayload: jest.fn(),
  findUserByRefreshToken: jest.fn(),
  revokeRefreshToken: jest.fn(),
  updateUserPasswordHash: jest.fn()
};

jest.unstable_mockModule("../src/services/queue.service.js", () => ({
  enqueueEmailJob: enqueueEmailJobMock,
  startEmailWorker: jest.fn(),
  emailQueue: { add: jest.fn() }
}));

jest.unstable_mockModule("../src/services/auth.service.js", () => authServiceMock);

jest.unstable_mockModule("../src/config/redis.js", () => ({
  default: {
    on: jest.fn(),
    quit: jest.fn(),
    ping: jest.fn().mockResolvedValue("PONG")
  }
}));

let app;

beforeAll(async () => {
  process.env.DB_NAME = process.env.DB_NAME || "smart_usine_test";
  process.env.JWT_SECRET = process.env.JWT_SECRET || "test_secret";
  const appModule = await import("../src/app.js");
  app = appModule.default;
});

beforeEach(() => {
  jest.clearAllMocks();
  authServiceMock.findUserByEmail.mockResolvedValue(null);
  authServiceMock.createUser.mockResolvedValue({
    id: 1,
    name: "Test User",
    email: "test@example.com"
  });
  authServiceMock.storeVerificationCode.mockResolvedValue();
  enqueueEmailJobMock.mockResolvedValue();
});

describe("POST /api/auth/register", () => {
  it("returns 201 and enqueues a verification email", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "test@example.com",
        password: "secret123"
      });

    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty("message");
    expect(authServiceMock.createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Test User",
        email: "test@example.com",
        passwordHash: expect.any(String)
      })
    );
    expect(authServiceMock.storeVerificationCode).toHaveBeenCalled();
    expect(enqueueEmailJobMock).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "test@example.com",
        context: "verification"
      })
    );
  });
});
