import { z } from "zod";
import { isValidCPF, onlyDigits } from "@/lib/cpf";

export const loginSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe sua senha."),
});

export type LoginInput = z.infer<typeof loginSchema>;

const passwordSchema = z
  .string()
  .min(8, "A senha deve ter no mínimo 8 caracteres.");

const nameSchema = z
  .string()
  .trim()
  .min(3, "Informe o nome completo.")
  .max(120, "Nome muito longo.");

const phoneSchema = z
  .string()
  .transform(onlyDigits)
  .refine((v) => v.length === 10 || v.length === 11, {
    message: "Informe um telefone válido com DDD.",
  });

const emailSchema = z.email("Informe um e-mail válido.");

export const workerSignupSchema = z
  .object({
    name: nameSchema,
    cpf: z
      .string()
      .transform(onlyDigits)
      .refine((v) => isValidCPF(v), { message: "CPF inválido." }),
    email: emailSchema,
    phone: phoneSchema,
    address: z
      .string()
      .trim()
      .min(5, "Informe seu endereço completo (rua, número, bairro, cidade)."),
    city: z.string().trim().min(2, "Informe a cidade."),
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
      { error: "Selecione a área de atuação." },
    ),
    availability: z.enum(
      ["MANHA", "TARDE", "NOITE", "MADRUGADA", "QUALQUER_HORARIO"],
      { error: "Selecione sua disponibilidade." },
    ),
    password: passwordSchema,
    confirmPassword: z.string(),
    consent: z.literal(true, {
      error: "É necessário aceitar os termos de privacidade.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export type WorkerSignupInput = z.infer<typeof workerSignupSchema>;

export const companySignupSchema = z
  .object({
    companyName: z
      .string()
      .trim()
      .min(2, "Informe o nome da empresa ou do contratante."),
    document: z
      .string()
      .transform(onlyDigits)
      .refine((v) => v.length === 11 || v.length === 14, {
        message: "Informe um CPF ou CNPJ válido.",
      }),
    email: emailSchema,
    phone: phoneSchema,
    address: z.string().trim().min(5, "Informe o endereço completo."),
    city: z.string().trim().min(2, "Informe a cidade."),
    description: z.string().trim().max(500).optional().or(z.literal("")),
    password: passwordSchema,
    confirmPassword: z.string(),
    consent: z.literal(true, {
      error: "É necessário aceitar os termos de privacidade.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export type CompanySignupInput = z.infer<typeof companySignupSchema>;
