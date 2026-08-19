import { describe, expect, it } from "vitest";
import { jobSchema } from "@/lib/validations/job";

const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
  .toISOString()
  .slice(0, 10);

const validJobInput = {
  title: "Garçom para evento",
  category: "EVENTOS" as const,
  description: "Descrição com mais de vinte caracteres para o bico.",
  date: tomorrow,
  startTime: "18:00",
  endTime: "23:00",
  address: "Rua das Flores, 100",
  city: "Brasília/DF",
  paymentValue: "180",
  paymentInfo: "",
  positions: "2",
  dressCode: "",
  requirements: [],
  minAge: "",
};

describe("jobSchema", () => {
  it("accepts a valid submission with an empty optional minAge", () => {
    const result = jobSchema.safeParse(validJobInput);
    expect(result.success).toBe(true);
  });

  it("accepts a valid minAge when provided", () => {
    const result = jobSchema.safeParse({ ...validJobInput, minAge: "18" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.minAge).toBe(18);
    }
  });

  it("rejects an end time before the start time", () => {
    const result = jobSchema.safeParse({
      ...validJobInput,
      startTime: "20:00",
      endTime: "18:00",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a date in the past", () => {
    const result = jobSchema.safeParse({
      ...validJobInput,
      date: "2020-01-01",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a non-positive payment value", () => {
    const result = jobSchema.safeParse({ ...validJobInput, paymentValue: "0" });
    expect(result.success).toBe(false);
  });

  it("rejects fewer than 1 position", () => {
    const result = jobSchema.safeParse({ ...validJobInput, positions: "0" });
    expect(result.success).toBe(false);
  });

  it("rejects a description shorter than 20 characters", () => {
    const result = jobSchema.safeParse({ ...validJobInput, description: "curto" });
    expect(result.success).toBe(false);
  });
});
