import { test, expect } from "@playwright/test";
import { publishJob, signUpCompany, signUpWorker } from "./utils";

test.describe("Fluxo E2E principal (trabalhador)", () => {
  test("trabalhador se cadastra, encontra um bico, se candidata e completa o ciclo até a avaliação", async ({
    browser,
  }) => {
    const ts = Date.now();
    const companyCtx = await browser.newContext();
    const companyPage = await companyCtx.newPage();
    const workerCtx = await browser.newContext();
    const workerPage = await workerCtx.newPage();

    // Setup: an approved company publishes a job for the worker to find.
    await signUpCompany(companyPage, {
      companyName: "Empresa E2E Principal",
      document: String(9_100_000_000_000 + ts).slice(0, 14),
      email: `empresa.principal.${ts}@example.com`,
      phone: "61988887777",
      address: "SHS Quadra 1",
      city: "Brasília/DF",
      password: "empresa1234",
    });

    const jobId = await publishJob(companyPage, {
      title: `Garçom evento principal ${ts}`,
      category: "Eventos",
      description: "Descrição do bico com mais de vinte caracteres para validação do formulário.",
      city: "Brasília/DF",
      address: "SGAS 900",
      daysFromNow: 3,
      startTime: "18:00",
      endTime: "23:00",
      paymentValue: "150",
      positions: "1",
    });

    // 1. Criar trabalhador
    await signUpWorker(workerPage, {
      name: "Trabalhador Principal E2E",
      email: `trabalhador.principal.${ts}@example.com`,
      phone: "61977776666",
      address: "Rua Um, 10",
      city: "Brasília/DF",
      category: "Eventos",
      availability: "Qualquer horário",
      password: "senha1234",
    });

    // 2. Login já realizado automaticamente no cadastro.
    // 3. Visualizar dashboard
    await expect(workerPage.getByRole("heading", { name: /Olá,/ })).toBeVisible();

    // 4. Encontrar bico / 5. Abrir detalhes
    await workerPage.goto(`/trabalhador/vagas/${jobId}`);
    await expect(workerPage.getByRole("heading", { name: `Garçom evento principal ${ts}` })).toBeVisible();

    // 6. Candidatar-se
    await workerPage.getByRole("button", { name: "Quero pegar este bico" }).click();
    await workerPage.getByRole("button", { name: "Confirmar candidatura" }).click();
    await expect(workerPage.getByText("Candidatura pendente")).toBeVisible();

    // 7. Empresa recebe candidatura
    await companyPage.goto(`/empresa/vagas/${jobId}/candidaturas`);
    await expect(companyPage.getByText("Trabalhador Principal E2E")).toBeVisible();

    // 8. Empresa aprova candidato
    await companyPage.getByRole("button", { name: "Aprovar" }).click();
    await companyPage.getByRole("button", { name: "Confirmar aprovação" }).click();
    await expect(companyPage.getByText("Ação realizada com sucesso.")).toBeVisible();

    // 9. Trabalhador recebe notificação / 10. Bico aparece como aprovado
    await workerPage.goto("/trabalhador/meus-bicos?tab=aprovados");
    await expect(workerPage.getByText(`Garçom evento principal ${ts}`)).toBeVisible();

    // 11. Bico é iniciado
    await companyPage.goto(`/empresa/vagas/${jobId}`);
    await companyPage.getByRole("button", { name: "Iniciar bico" }).click();
    await expect(companyPage.getByText("Em andamento")).toBeVisible();

    // 12. Bico é concluído
    await companyPage.getByRole("button", { name: "Concluir bico" }).click();
    await expect(companyPage.getByText("Concluído")).toBeVisible();

    // 13. Empresa avalia trabalhador
    await companyPage.getByRole("button", { name: "Avaliar" }).click();
    await companyPage.locator('button[aria-label="5 estrela(s)"]').click();
    await companyPage.fill(
      'textarea[placeholder="Comentário (opcional)"]',
      "Ótimo profissional!",
    );
    await companyPage.getByRole("button", { name: "Enviar avaliação" }).click();
    await expect(companyPage.getByText("Avaliação enviada!")).toBeVisible();

    // 14. Avaliação aparece no perfil
    await workerPage.goto("/trabalhador/perfil");
    await expect(workerPage.getByText("5.0", { exact: false }).first()).toBeVisible();

    // 15. Bico entra no histórico
    await workerPage.goto("/trabalhador/meus-bicos?tab=historico");
    await expect(workerPage.getByText(`Garçom evento principal ${ts}`)).toBeVisible();

    await companyCtx.close();
    await workerCtx.close();
  });
});
