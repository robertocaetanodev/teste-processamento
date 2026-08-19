import type { Page } from "@playwright/test";

function cpfCheckDigit(digits: number[]): number {
  const sum = digits.reduce(
    (acc, digit, i) => acc + digit * (digits.length + 1 - i),
    0,
  );
  const remainder = (sum * 10) % 11;
  return remainder === 10 ? 0 : remainder;
}

let cpfCounter = 0;

export function nextValidCpf(): string {
  cpfCounter += 1;
  const seed = Date.now() + cpfCounter;
  const base = String(seed).slice(-9).padStart(9, "0").split("").map(Number);
  const d1 = cpfCheckDigit(base);
  const d2 = cpfCheckDigit([...base, d1]);
  return [...base, d1, d2].join("");
}

export async function signUpWorker(
  page: Page,
  opts: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    category: string;
    availability: string;
    password: string;
  },
) {
  await page.goto("/cadastro/trabalhador");
  await page.fill('input[placeholder="Seu nome completo"]', opts.name);
  await page.fill('input[placeholder="000.000.000-00"]', nextValidCpf());
  await page.fill('input[placeholder="(00) 00000-0000"]', opts.phone);
  await page.fill('input[placeholder="voce@exemplo.com"]', opts.email);
  await page.fill('input[placeholder="Rua, número, bairro, cidade"]', opts.address);
  await page.fill('input[placeholder="Ex: São Sebastião/DF"]', opts.city);

  const triggers = page.getByRole("combobox");
  await triggers.nth(0).click();
  await page.getByRole("option", { name: opts.category }).click();
  await triggers.nth(1).click();
  await page.getByRole("option", { name: opts.availability }).click();

  await page.fill('input[placeholder="Mínimo 8 caracteres"]', opts.password);
  await page.fill('input[placeholder="Repita a senha"]', opts.password);
  await page.getByRole("checkbox").click();

  await Promise.all([
    page.waitForURL("**/trabalhador/dashboard", { timeout: 15_000 }),
    page.getByRole("button", { name: "Criar conta e começar a trabalhar" }).click(),
  ]);
}

export async function signUpCompany(
  page: Page,
  opts: {
    companyName: string;
    document: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    password: string;
  },
) {
  await page.goto("/cadastro/empresa");
  await page.fill('input[placeholder="Nome fantasia ou seu nome"]', opts.companyName);
  await page.fill('input[placeholder="000.000.000-00"]', opts.document);
  await page.fill('input[placeholder="(00) 00000-0000"]', opts.phone);
  await page.fill('input[placeholder="contato@empresa.com"]', opts.email);
  await page.fill('input[placeholder="Rua, número, bairro, cidade"]', opts.address);
  await page.fill('input[placeholder="Ex: Brasília/DF"]', opts.city);
  await page.fill('input[placeholder="Mínimo 8 caracteres"]', opts.password);
  await page.fill('input[placeholder="Repita a senha"]', opts.password);
  await page.getByRole("checkbox").click();

  await Promise.all([
    page.waitForURL("**/empresa/dashboard", { timeout: 15_000 }),
    page.getByRole("button", { name: "Criar conta e publicar bicos" }).click(),
  ]);
}

export async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.getByRole("button", { name: "Entrar" }).click();
}

export async function publishJob(
  page: Page,
  opts: {
    title: string;
    category: string;
    description: string;
    city: string;
    address: string;
    daysFromNow: number;
    startTime: string;
    endTime: string;
    paymentValue: string;
    positions: string;
  },
): Promise<string> {
  await page.goto("/empresa/publicar");
  await page.fill('input[placeholder="Ex: Garçom para evento"]', opts.title);
  await page.getByRole("combobox").first().click();
  await page.getByRole("option", { name: opts.category }).click();
  await page.fill(
    'textarea[placeholder="Descreva as atividades do bico"]',
    opts.description,
  );
  const dateStr = new Date(Date.now() + opts.daysFromNow * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  await page.fill('input[type="date"]', dateStr);
  await page.locator('input[type="time"]').nth(0).fill(opts.startTime);
  await page.locator('input[type="time"]').nth(1).fill(opts.endTime);
  await page.fill('input[placeholder="Rua, número, bairro"]', opts.address);
  await page.fill('input[placeholder="Ex: Brasília/DF"]', opts.city);
  await page.fill('input[placeholder="150.00"]', opts.paymentValue);
  await page.getByLabel("Quantidade de trabalhadores").fill(opts.positions);

  await Promise.all([
    page.waitForURL("**/empresa/vagas/**", { timeout: 15_000 }),
    page.getByRole("button", { name: "Publicar bico" }).click(),
  ]);

  const url = page.url();
  return url.split("/").pop()!;
}
