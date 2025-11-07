import express from "express";
import request from "supertest";
import cookieParser from "cookie-parser";
import { jest } from "@jest/globals";

const enqueueEmailJobMock = jest.fn(() => Promise.resolve());

jest.unstable_mockModule("../queue/emailQueue.js", () => ({
  enqueueEmailJob: enqueueEmailJobMock
}));

const { default: authRoutes } = await import("../api/auth.js");

const createFakeDb = () => {
  let autoId = 1;
  const users = [];

  const findUserByEmail = (email) => users.find((u) => u.email === email);
  const findUserById = (id) => users.find((u) => u.id === id);

  const query = async (sql, params = []) => {
    if (sql.startsWith("SELECT id FROM users WHERE email")) {
      const email = params[0];
      const user = findUserByEmail(email);
      return [[user ? { id: user.id } : undefined].filter(Boolean)];
    }

    if (sql.startsWith("SELECT id, verification_code, is_verified FROM users WHERE email")) {
      const email = params[0];
      const user = findUserByEmail(email);
      return [[user ? {
        id: user.id,
        verification_code: user.verification_code,
        is_verified: user.is_verified
      } : undefined].filter(Boolean)];
    }

    if (sql.startsWith("SELECT id, name, email, password_hash, is_verified FROM users WHERE email")) {
      const email = params[0];
      const user = findUserByEmail(email);
      return [[user ? {
        id: user.id,
        name: user.name,
        email: user.email,
        password_hash: user.password_hash,
        is_verified: user.is_verified
      } : undefined].filter(Boolean)];
    }

    if (sql.startsWith("SELECT password FROM users WHERE id")) {
      const id = params[0];
      const user = findUserById(id);
      return [[user ? { password: user.password ?? null } : undefined].filter(Boolean)];
    }

    if (sql.startsWith("SELECT id, name, email, is_verified, login_code FROM users WHERE email")) {
      const email = params[0];
      const user = findUserByEmail(email);
      return [[user ? {
        id: user.id,
        name: user.name,
        email: user.email,
        is_verified: user.is_verified,
        login_code: user.login_code ?? null
      } : undefined].filter(Boolean)];
    }

    if (sql.startsWith("SELECT id, name, email FROM users WHERE refresh_token = ?")) {
      const token = params[0];
      const user = users.find((u) => u.refresh_token === token);
      return [[user ? { id: user.id, name: user.name, email: user.email } : undefined].filter(Boolean)];
    }

    if (sql.startsWith("SELECT id, is_verified FROM users WHERE email")) {
      const email = params[0];
      const user = findUserByEmail(email);
      return [[user ? { id: user.id, is_verified: user.is_verified } : undefined].filter(Boolean)];
    }

    throw new Error(`Unhandled query: ${sql}`);
  };

  const execute = async (sql, params = []) => {
    if (sql.startsWith("INSERT INTO users")) {
      const [name, email, passwordHash] = params;
      const newUser = {
        id: autoId++,
        name,
        email,
        password_hash: passwordHash,
        is_verified: 0,
        verification_code: null,
        login_code: null,
        refresh_token: null
      };
      users.push(newUser);
      return [{ insertId: newUser.id }];
    }

    if (sql.startsWith("UPDATE users SET verification_code = ?, verification_code_created_at")) {
      const [code, id] = params;
      const user = findUserById(id);
      if (user) {
        user.verification_code = code;
        user.verification_code_created_at = new Date();
      }
      return [{ affectedRows: user ? 1 : 0 }];
    }

    if (sql.startsWith("UPDATE users SET is_verified = 1")) {
      const [id] = params.slice(-1);
      const user = findUserById(id);
      if (user) {
        user.is_verified = 1;
        user.verification_code = null;
        user.verification_code_created_at = null;
      }
      return [{ affectedRows: user ? 1 : 0 }];
    }

    if (sql.startsWith("UPDATE users SET verification_code = NULL")) {
      const [id] = params.slice(-1);
      const user = findUserById(id);
      if (user) {
        user.verification_code = null;
        user.verification_code_created_at = null;
      }
      return [{ affectedRows: user ? 1 : 0 }];
    }

    if (sql.startsWith("UPDATE users SET login_code = ?, login_code_created_at")) {
      const [code, id] = params;
      const user = findUserById(id);
      if (user) {
        user.login_code = code;
        user.login_code_created_at = new Date();
      }
      return [{ affectedRows: user ? 1 : 0 }];
    }

    if (sql.startsWith("UPDATE users SET login_code = NULL")) {
      const [id] = params;
      const user = findUserById(id);
      if (user) {
        user.login_code = null;
        user.login_code_created_at = null;
      }
      return [{ affectedRows: user ? 1 : 0 }];
    }

    if (sql.startsWith("UPDATE users SET refresh_token = ? WHERE id = ?")) {
      const [token, id] = params;
      const user = findUserById(id);
      if (user) {
        user.refresh_token = token;
      }
      return [{ affectedRows: user ? 1 : 0 }];
    }

    if (sql.startsWith("UPDATE users SET refresh_token = NULL WHERE id = ?")) {
      const [id] = params;
      const user = findUserById(id);
      if (user) {
        user.refresh_token = null;
      }
      return [{ affectedRows: user ? 1 : 0 }];
    }

    if (sql.startsWith("UPDATE users SET refresh_token = NULL WHERE refresh_token = ?")) {
      const [token] = params;
      const user = users.find((u) => u.refresh_token === token);
      if (user) {
        user.refresh_token = null;
      }
      return [{ affectedRows: user ? 1 : 0 }];
    }

    throw new Error(`Unhandled execute: ${sql}`);
  };

  return {
    users,
    query,
    execute
  };
};

const createTestApp = (db) => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use((req, _res, next) => {
    req.db = db;
    next();
  });
  app.use("/api/auth", authRoutes);
  return app;
};

describe("Auth flow", () => {
  let db;
  let app;

  beforeEach(() => {
    db = createFakeDb();
    app = createTestApp(db);
    enqueueEmailJobMock.mockClear();
  });

  test("register, verify and login with OTP", async () => {
    const email = "worker@factory.io";

    const registerResponse = await request(app)
      .post("/api/auth/register")
      .send({ name: "Alex", email, password: "secret123" })
      .expect(201);

    expect(registerResponse.body).toMatchObject({
      email,
      message: expect.any(String)
    });
    expect(enqueueEmailJobMock).toHaveBeenCalledWith({
      email,
      code: expect.any(String),
      context: "verification"
    });

    const verificationCode = db.users[0].verification_code;

    await request(app)
      .post("/api/auth/verify-code")
      .send({ email, code: verificationCode })
      .expect(200);

    expect(db.users[0].is_verified).toBe(1);

    const loginResponse = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "secret123" })
      .expect(200);

    expect(loginResponse.body).toMatchObject({
      requiresCode: true,
      email
    });
    expect(enqueueEmailJobMock).toHaveBeenLastCalledWith({
      email,
      code: expect.any(String),
      context: "login"
    });

    const loginCode = db.users[0].login_code;

    const verifyLoginResponse = await request(app)
      .post("/api/auth/login/verify-code")
      .send({ email, code: loginCode })
      .expect(200);

    expect(verifyLoginResponse.body).toMatchObject({
      token: expect.any(String),
      user: { email }
    });
    expect(verifyLoginResponse.headers["set-cookie"]).toEqual(
      expect.arrayContaining([expect.stringContaining("refreshToken=")])
    );
  });
});
