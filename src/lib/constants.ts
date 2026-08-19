import type { Availability, WorkCategory } from "@/generated/prisma/enums";

export const CATEGORY_LABELS: Record<WorkCategory, string> = {
  GARCOM: "Garçom",
  AUXILIAR_COZINHA: "Auxiliar de cozinha",
  EVENTOS: "Eventos",
  CARGA_DESCARGA: "Carga e descarga",
  LIMPEZA: "Limpeza",
  AJUDANTE_OBRA: "Ajudante de obra",
  PROMOTOR_VENDAS: "Promotor de vendas",
  ATENDIMENTO: "Atendimento",
  ENTREGAS: "Entregas",
  OUTROS: "Outros",
};

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  MANHA: "Manhã (6h–12h)",
  TARDE: "Tarde (12h–18h)",
  NOITE: "Noite (18h–00h)",
  MADRUGADA: "Madrugada (00h–6h)",
  QUALQUER_HORARIO: "Qualquer horário",
};

export const JOB_STATUS_LABELS = {
  PUBLISHED: "Publicado",
  PAUSED: "Pausado",
  CLOSED: "Encerrado",
  ARCHIVED: "Arquivado",
  CANCELLED: "Cancelado",
} as const;

export const APPLICATION_STATUS_LABELS = {
  PENDING: "Pendente",
  APPROVED: "Aprovada",
  REJECTED: "Recusada",
  WITHDRAWN: "Retirada",
  CANCELLED: "Cancelada",
} as const;

export const WORK_STATUS_LABELS = {
  SCHEDULED: "Agendado",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
} as const;

export const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS).map(
  ([value, label]) => ({ value: value as WorkCategory, label }),
);

export const AVAILABILITY_OPTIONS = Object.entries(AVAILABILITY_LABELS).map(
  ([value, label]) => ({ value: value as Availability, label }),
);
