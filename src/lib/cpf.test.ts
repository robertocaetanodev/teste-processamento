import { describe, expect, it } from "vitest";
import { formatCPF, formatPhone, isValidCPF, onlyDigits } from "@/lib/cpf";

describe("isValidCPF", () => {
  it("accepts known valid CPFs", () => {
    expect(isValidCPF("529.982.247-25")).toBe(true);
    expect(isValidCPF("11144477735")).toBe(true);
    expect(isValidCPF("93541134780")).toBe(true);
  });

  it("rejects CPFs with wrong check digits", () => {
    expect(isValidCPF("52998224726")).toBe(false);
    expect(isValidCPF("11144477736")).toBe(false);
  });

  it("rejects CPFs with repeated digits", () => {
    expect(isValidCPF("11111111111")).toBe(false);
    expect(isValidCPF("00000000000")).toBe(false);
  });

  it("rejects CPFs with wrong length", () => {
    expect(isValidCPF("123456")).toBe(false);
    expect(isValidCPF("")).toBe(false);
  });
});

describe("onlyDigits", () => {
  it("strips non-numeric characters", () => {
    expect(onlyDigits("529.982.247-25")).toBe("52998224725");
    expect(onlyDigits("(61) 99999-8888")).toBe("61999998888");
  });
});

describe("formatCPF", () => {
  it("applies the standard CPF mask progressively", () => {
    expect(formatCPF("529")).toBe("529");
    expect(formatCPF("52998224725")).toBe("529.982.247-25");
  });

  it("ignores extra digits beyond 11", () => {
    expect(formatCPF("529982247251234")).toBe("529.982.247-25");
  });
});

describe("formatPhone", () => {
  it("formats an 11-digit mobile number", () => {
    expect(formatPhone("61999998888")).toBe("(61) 99999-8888");
  });

  it("formats a 10-digit landline number", () => {
    expect(formatPhone("6133334444")).toBe("(61) 3333-4444");
  });
});
