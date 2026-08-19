"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import {
  companySignupSchema,
  loginSchema,
  workerSignupSchema,
} from "@/lib/validations/auth";

const roleHome: Record<string, string> = {
  WORKER: "/trabalhador/dashboard",
  COMPANY: "/empresa/dashboard",
  ADMIN: "/admin",
};

export type ActionResult = { error: string } | { success: true };
export type LoginResult =
  | { error: string }
  | { success: true; redirectTo: string };

export async function loginAction(input: unknown): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Dados inválidos. Verifique e-mail e senha." };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
      select: { role: true },
    });

    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });

    return { success: true, redirectTo: roleHome[user?.role ?? ""] ?? "/" };
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        const cause = (error.cause as { err?: Error } | undefined)?.err;
        if (cause?.message === "BLOCKED_ACCOUNT") {
          return {
            error:
              "Sua conta foi bloqueada. Entre em contato com o suporte para mais informações.",
          };
        }
        return { error: "E-mail ou senha incorretos." };
      }
      return { error: "Não foi possível entrar. Tente novamente." };
    }
    throw error;
  }
}

export async function workerSignupAction(input: unknown): Promise<ActionResult> {
  const parsed = workerSignupSchema.safeParse(input);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { error: first?.message ?? "Dados inválidos." };
  }

  const data = parsed.data;
  const email = data.email.toLowerCase();

  const [existingEmail, existingCpf] = await Promise.all([
    prisma.user.findUnique({ where: { email } }),
    prisma.workerProfile.findUnique({ where: { cpf: data.cpf } }),
  ]);

  if (existingEmail) {
    return { error: "Já existe uma conta cadastrada com este e-mail." };
  }
  if (existingCpf) {
    return { error: "Já existe uma conta cadastrada com este CPF." };
  }

  const passwordHash = await hashPassword(data.password);

  try {
    await prisma.user.create({
      data: {
        name: data.name,
        email,
        phone: data.phone,
        passwordHash,
        role: "WORKER",
        workerProfile: {
          create: {
            cpf: data.cpf,
            address: data.address,
            city: data.city,
            category: data.category,
            availability: data.availability,
          },
        },
      },
    });
  } catch {
    return {
      error: "Não foi possível concluir o cadastro. Tente novamente.",
    };
  }

  try {
    await signIn("credentials", {
      email,
      password: data.password,
      redirect: false,
    });
  } catch {
    // Account was created; user can log in manually if auto sign-in fails.
  }

  return { success: true };
}

export async function companySignupAction(
  input: unknown,
): Promise<ActionResult> {
  const parsed = companySignupSchema.safeParse(input);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { error: first?.message ?? "Dados inválidos." };
  }

  const data = parsed.data;
  const email = data.email.toLowerCase();

  const [existingEmail, existingDoc] = await Promise.all([
    prisma.user.findUnique({ where: { email } }),
    prisma.companyProfile.findUnique({ where: { document: data.document } }),
  ]);

  if (existingEmail) {
    return { error: "Já existe uma conta cadastrada com este e-mail." };
  }
  if (existingDoc) {
    return { error: "Já existe uma conta cadastrada com este CPF/CNPJ." };
  }

  const passwordHash = await hashPassword(data.password);

  try {
    await prisma.user.create({
      data: {
        name: data.companyName,
        email,
        phone: data.phone,
        passwordHash,
        role: "COMPANY",
        companyProfile: {
          create: {
            companyName: data.companyName,
            document: data.document,
            address: data.address,
            city: data.city,
            description: data.description || null,
          },
        },
      },
    });
  } catch {
    return {
      error: "Não foi possível concluir o cadastro. Tente novamente.",
    };
  }

  try {
    await signIn("credentials", {
      email,
      password: data.password,
      redirect: false,
    });
  } catch {
    // Account was created; user can log in manually if auto sign-in fails.
  }

  return { success: true };
}
