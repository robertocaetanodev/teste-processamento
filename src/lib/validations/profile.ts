import { z } from "zod";

export const workerProfileUpdateSchema = z.object({
  address: z.string().trim().min(5, "Informe seu endereço completo."),
  city: z.string().trim().min(2, "Informe a cidade."),
  category: z.enum([
    "GARCOM",
    "AUXILIAR_COZINHA",
    "EVENTOS",
    "CARGA_DESCARGA",
    "LIMPEZA",
    "AJUDANTE_OBRA",
    "PROMOTOR_VENDAS",
    "ATENDIMENTO",
    "ENTREGAS",
    "OUTROS",
  ]),
  availability: z.enum([
    "MANHA",
    "TARDE",
    "NOITE",
    "MADRUGADA",
    "QUALQUER_HORARIO",
  ]),
  bio: z.string().trim().max(500).optional().or(z.literal("")),
});

export type WorkerProfileUpdateInput = z.infer<typeof workerProfileUpdateSchema>;
