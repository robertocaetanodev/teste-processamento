import { describe, expect, it } from "vitest";
import { loginSchema, workerSignupSchema } from "@/lib/validations/auth";

describe("loginSchema", () => {
  it("accepts a valid email and password", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "secret123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "secret123",
    });
    expect(result.success).toBe(false);
  });
});

const validWorkerInput = {
  name: "Maria da Silva",
  cpf: "111.444.777-35",
  email: "maria@example.com",
  phone: "(61) 99999-8888",
  address: "Rua das Flores, 100, Centro",
  city: "Brasília/DF",
  category: "GARCOM" as const,
  availability: "QUALQUER_HORARIO" as const,
  password: "senha1234",
  confirmPassword: "senha1234",
  consent: true as const,
};

describe("workerSignupSchema", () => {
  it("accepts a fully valid submission", () => {
    const result = workerSignupSchema.safeParse(validWorkerInput);
    expect(result.success).toBe(true);
  });

  it("rejects an invalid CPF", () => {
    const result = workerSignupSchema.safeParse({
      ...validWorkerInput,
      cpf: "111.444.777-36",
    });
    expect(result.success).toBe(false);
  });

  it("rejects mismatched passwords", () => {
    const result = workerSignupSchema.safeParse({
      ...validWorkerInput,
      confirmPassword: "different123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password shorter than 8 characters", () => {
    const result = workerSignupSchema.safeParse({
      ...validWorkerInput,
      password: "1234567",
      confirmPassword: "1234567",
    });
    expect(result.success).toBe(false);
  });

  it("requires consent to be explicitly true", () => {
    const result = workerSignupSchema.safeParse({
      ...validWorkerInput,
      consent: false,
    });
    expect(result.success).toBe(false);
  });
});
