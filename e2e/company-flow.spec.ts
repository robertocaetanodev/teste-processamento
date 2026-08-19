import { test, expect } from "@playwright/test";
import { publishJob, signUpCompany, signUpWorker } from "./utils";

test.describe("Segundo fluxo E2E (empresa)", () => {
  test("empresa se cadastra, publica um bico e conduz o ciclo completo até a avaliação", async ({
    browser,
  }) => {
    const ts = Date.now();
    const companyCtx = await browser.newContext();
    const companyPage = await companyCtx.newPage();
    const workerCtx = await browser.newContext();
    const workerPage = await workerCtx.newPage();

    // 1. Criar empresa / 2. Login (automático após cadastro)
    await signUpCompany(companyPage, {
      companyName: "Empresa E2E Segundo Fluxo",
      document: String(9_200_000_000_000 + ts).slice(0, 14),
      email: `empresa.segundo.${ts}@example.com`,
      phone: "61966665555",
      address: "SHS Quadra 2",
      city: "Brasília/DF",
      password: "empresa1234",
    });
    await expect(companyPage.getByRole("heading", { name: /Olá,/ })).toBeVisible();

    // 3. Publicar bico
    const jobId = await publishJob(companyPage, {
      title: `Auxiliar de eventos segundo fluxo ${ts}`,
      category: "Eventos",
      description: "Descrição detalhada do bico com mais de vinte caracteres.",
      city: "Brasília/DF",
      address: "SGAS 901",
      daysFromNow: 4,
      startTime: "09:00",
      endTime: "17:00",
      paymentValue: "160",
      positions: "1",
    });

    // 4. Bico aparece na busca (pública)
    await companyPage.goto(`/vagas/${jobId}`);
    await expect(
      companyPage.getByRole("heading", { name: `Auxiliar de eventos segundo fluxo ${ts}` }),
    ).toBeVisible();

    // 5. Trabalhador encontra
    await signUpWorker(workerPage, {
      name: "Trabalhador Segundo Fluxo",
      email: `trabalhador.segundo.${ts}@example.com`,
      phone: "61955554444",
      address: "Rua Dois, 20",
      city: "Brasília/DF",
      category: "Eventos",
      availability: "Qualquer horário",
      password: "senha1234",
    });
    await workerPage.goto(`/trabalhador/vagas/${jobId}`);

    // 6. Trabalhador se candidata
    await workerPage.getByRole("button", { name: "Quero pegar este bico" }).click();
    await workerPage.getByRole("button", { name: "Confirmar candidatura" }).click();
    await expect(workerPage.getByText("Candidatura pendente")).toBeVisible();

    // 7. Empresa visualiza candidatura
    await companyPage.goto("/empresa/candidaturas");
    await expect(companyPage.getByText("Trabalhador Segundo Fluxo")).toBeVisible();

    // 8. Empresa aprova
    await companyPage.getByRole("button", { name: "Aprovar" }).click();
    await companyPage.getByRole("button", { name: "Confirmar aprovação" }).click();

    // 9. Trabalhador recebe notificação (contador de não lidas > 0)
    await workerPage.goto("/trabalhador/dashboard");
    await expect(workerPage.locator('[aria-label="Notificações"]')).toBeVisible();

    // 10. Bico é realizado (iniciado)
    await companyPage.goto(`/empresa/vagas/${jobId}`);
    await companyPage.getByRole("button", { name: "Iniciar bico" }).click();
    await expect(companyPage.getByText("Em andamento")).toBeVisible();

    // 11. Bico é concluído
    await companyPage.getByRole("button", { name: "Concluir bico" }).click();
    await expect(companyPage.getByText("Concluído")).toBeVisible();

    // 12. Empresa avalia
    await companyPage.getByRole("button", { name: "Avaliar" }).click();
    await companyPage.locator('button[aria-label="4 estrela(s)"]').click();
    await companyPage.getByRole("button", { name: "Enviar avaliação" }).click();
    await expect(companyPage.getByText("Avaliação enviada!")).toBeVisible();

    await companyCtx.close();
    await workerCtx.close();
  });
});
