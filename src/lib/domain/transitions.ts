import type {
  ApplicationStatus,
  JobStatus,
  WorkStatus,
} from "@/generated/prisma/enums";

const JOB_TRANSITIONS: Record<JobStatus, JobStatus[]> = {
  PUBLISHED: ["PAUSED", "CLOSED"],
  PAUSED: ["PUBLISHED", "CLOSED"],
  CLOSED: ["ARCHIVED"],
  CANCELLED: ["ARCHIVED"],
  ARCHIVED: [],
};

export function canTransitionJob(from: JobStatus, to: JobStatus): boolean {
  return JOB_TRANSITIONS[from]?.includes(to) ?? false;
}

const APPLICATION_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  PENDING: ["APPROVED", "REJECTED", "WITHDRAWN"],
  APPROVED: ["CANCELLED"],
  REJECTED: [],
  WITHDRAWN: [],
  CANCELLED: [],
};

export function canTransitionApplication(
  from: ApplicationStatus,
  to: ApplicationStatus,
): boolean {
  return APPLICATION_TRANSITIONS[from]?.includes(to) ?? false;
}

const WORK_TRANSITIONS: Record<WorkStatus, WorkStatus[]> = {
  SCHEDULED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function canTransitionWork(from: WorkStatus, to: WorkStatus): boolean {
  return WORK_TRANSITIONS[from]?.includes(to) ?? false;
}
