import { describe, expect, it } from "vitest";
import {
  canTransitionApplication,
  canTransitionJob,
  canTransitionWork,
} from "@/lib/domain/transitions";

describe("canTransitionJob", () => {
  it("allows publishing to be paused or closed", () => {
    expect(canTransitionJob("PUBLISHED", "PAUSED")).toBe(true);
    expect(canTransitionJob("PUBLISHED", "CLOSED")).toBe(true);
  });

  it("allows a closed job to be archived", () => {
    expect(canTransitionJob("CLOSED", "ARCHIVED")).toBe(true);
  });

  it("does not allow reopening an archived job", () => {
    expect(canTransitionJob("ARCHIVED", "PUBLISHED")).toBe(false);
  });

  it("does not allow archiving directly from published", () => {
    expect(canTransitionJob("PUBLISHED", "ARCHIVED")).toBe(false);
  });
});

describe("canTransitionApplication", () => {
  it("allows a pending application to be approved, rejected or withdrawn", () => {
    expect(canTransitionApplication("PENDING", "APPROVED")).toBe(true);
    expect(canTransitionApplication("PENDING", "REJECTED")).toBe(true);
    expect(canTransitionApplication("PENDING", "WITHDRAWN")).toBe(true);
  });

  it("does not allow approving a rejected application", () => {
    expect(canTransitionApplication("REJECTED", "APPROVED")).toBe(false);
  });

  it("does not allow re-approving an approved application", () => {
    expect(canTransitionApplication("APPROVED", "APPROVED")).toBe(false);
  });

  it("allows cancelling an approved application", () => {
    expect(canTransitionApplication("APPROVED", "CANCELLED")).toBe(true);
  });
});

describe("canTransitionWork", () => {
  it("follows the scheduled -> in_progress -> completed lifecycle", () => {
    expect(canTransitionWork("SCHEDULED", "IN_PROGRESS")).toBe(true);
    expect(canTransitionWork("IN_PROGRESS", "COMPLETED")).toBe(true);
  });

  it("does not allow completing a work that has not started", () => {
    expect(canTransitionWork("SCHEDULED", "COMPLETED")).toBe(false);
  });

  it("does not allow starting a cancelled work", () => {
    expect(canTransitionWork("CANCELLED", "IN_PROGRESS")).toBe(false);
  });

  it("does not allow cancelling a completed work", () => {
    expect(canTransitionWork("COMPLETED", "CANCELLED")).toBe(false);
  });

  it("allows cancelling scheduled or in-progress work", () => {
    expect(canTransitionWork("SCHEDULED", "CANCELLED")).toBe(true);
    expect(canTransitionWork("IN_PROGRESS", "CANCELLED")).toBe(true);
  });
});
