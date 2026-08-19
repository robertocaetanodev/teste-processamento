import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const jobSchema = z
  .object({
    title: z.string().trim().min(3, "Informe um título para o bico.").max(120),
    category: z.enum(
      [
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
      ],
      { error: "Selecione uma categoria." },
    ),
    description: z
      .string()
      .trim()
      .min(20, "Descreva o bico com pelo menos 20 caracteres."),
    date: z
      .string()
      .refine((v) => !Number.isNaN(Date.parse(v)), "Informe uma data válida.")
      .refine((v) => new Date(v) >= new Date(new Date().toDateString()), {
        message: "A data não pode estar no passado.",
      }),
    startTime: z.string().regex(timeRegex, "Informe um horário válido."),
    endTime: z.string().regex(timeRegex, "Informe um horário válido."),
    address: z.string().trim().min(5, "Informe o endereço completo."),
    city: z.string().trim().min(2, "Informe a cidade."),
    paymentValue: z.coerce
      .number({ error: "Informe um valor válido." })
      .positive("O valor deve ser maior que zero."),
    paymentInfo: z.string().trim().max(300).optional().or(z.literal("")),
    positions: z.coerce
      .number({ error: "Informe a quantidade de vagas." })
      .int()
      .min(1, "É necessária pelo menos 1 vaga."),
    dressCode: z.string().trim().max(200).optional().or(z.literal("")),
    requirements: z.array(z.string().trim().min(1)).default([]),
    minAge: z.preprocess(
      (v) => (v === "" || v === undefined || v === null ? undefined : v),
      z.coerce.number().int().min(14).max(100).optional(),
    ),
  })
  .refine((data) => data.startTime < data.endTime, {
    message: "O horário final deve ser depois do horário inicial.",
    path: ["endTime"],
  });

export type JobInput = z.infer<typeof jobSchema>;
