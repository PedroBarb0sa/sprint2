import jwt from "jsonwebtoken";
import { authMiddleware, adminMiddleware, JWT_SECRET } from "../middleware/auth.js";
import type { AuthRequest } from "../middleware/auth.js";
import type { Response, NextFunction } from "express";

function mockResponse(): Response {
  const res: Partial<Response> = {};
  (res as any).status = jest.fn().mockReturnValue(res);
  (res as any).json = jest.fn().mockReturnValue(res);
  return res as Response;
}

describe("authMiddleware", () => {
  let next: NextFunction;

  beforeEach(() => {
    next = jest.fn();
  });

  it("deve retornar 401 quando nenhum token é fornecido", () => {
    const req = { headers: {} } as AuthRequest;
    const res = mockResponse();
    authMiddleware(req, res, next);
    expect((res as any).status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("deve retornar 401 quando header não começa com Bearer", () => {
    const req = { headers: { authorization: "Token xpto" } } as AuthRequest;
    const res = mockResponse();
    authMiddleware(req, res, next);
    expect((res as any).status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("deve retornar 401 quando token é inválido", () => {
    const req = { headers: { authorization: "Bearer tokeninvalido" } } as AuthRequest;
    const res = mockResponse();
    authMiddleware(req, res, next);
    expect((res as any).status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("deve chamar next() e popular req.user com token válido", () => {
    const payload = { id: "u1", email: "user@test.com", role: "user", name: "Usuário" };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });
    const req = { headers: { authorization: `Bearer ${token}` } } as AuthRequest;
    const res = mockResponse();
    authMiddleware(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user).toMatchObject(payload);
  });
});

describe("adminMiddleware", () => {
  it("deve retornar 403 para usuário comum", () => {
    const req = { user: { id: "u1", email: "a@a.com", role: "user", name: "User" } } as AuthRequest;
    const res = mockResponse();
    const next = jest.fn();
    adminMiddleware(req, res, next);
    expect((res as any).status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("deve chamar next() para admin", () => {
    const req = { user: { id: "u1", email: "a@a.com", role: "admin", name: "Admin" } } as AuthRequest;
    const res = mockResponse();
    const next = jest.fn();
    adminMiddleware(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
