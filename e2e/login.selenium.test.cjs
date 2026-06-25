/**
 * Teste de Interface (E2E) com Selenium WebDriver
 * Arquivo: e2e/login.selenium.test.cjs
 *
 * Pré-requisitos:
 *   npm install --save-dev selenium-webdriver chromedriver
 *
 * Como rodar localmente:
 *   1. npm run dev (em outro terminal)
 *   2. node e2e/login.selenium.test.cjs
 *
 * No CI (GitHub Actions), é rodado com npm run test:e2e
 */

const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");

const BASE_URL = process.env.BASE_URL || "http://localhost:5000";
const TIMEOUT = 15000;

async function runTests() {
  const options = new chrome.Options();
  options.addArguments(
    "--headless=new",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--window-size=1366,768",
    "--disable-gpu"
  );

  const driver = await new Builder()
    .forBrowser("chrome")
    .setChromeOptions(options)
    .build();

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✓ ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ✗ ${name}: ${err.message}`);
      failed++;
    }
  }

  try {
    console.log(`\n🧪 SunHost Floripa - Testes de Interface (Selenium)`);
    console.log(`📡 URL: ${BASE_URL}\n`);

    // Teste 1: Página inicial carrega
    await test("Página inicial carrega corretamente", async () => {
      await driver.get(BASE_URL);
      await driver.wait(until.elementLocated(By.css("header")), TIMEOUT);
      const title = await driver.getTitle();
      if (!title) throw new Error("Título da página está vazio");
    });

    // Teste 2: Header contém botão de cadastro
    await test("Header exibe botões de Login e Cadastrar", async () => {
      const cadastrarBtn = await driver.wait(
        until.elementLocated(By.xpath("//button[contains(text(),'Cadastrar')]")),
        TIMEOUT
      );
      if (!(await cadastrarBtn.isDisplayed())) throw new Error("Botão Cadastrar não visível");
    });

    // Teste 3: Modal de signup abre
    await test("Modal de cadastro abre ao clicar em Cadastrar", async () => {
      const btn = await driver.findElement(By.xpath("//button[contains(text(),'Cadastrar')]"));
      await btn.click();
      await driver.wait(
        until.elementLocated(By.xpath("//h2[contains(text(),'Criar conta')]")),
        TIMEOUT
      );
    });

    // Teste 4: Cadastro funciona com dados válidos
    const randomEmail = `e2e_${Date.now()}@sunhost.com`;
    await test(`Cadastro com email ${randomEmail}`, async () => {
      await driver.findElement(By.css("input[placeholder='Seu nome']")).sendKeys("Teste E2E Selenium");
      await driver.findElement(By.css("input[placeholder='seu@email.com']")).sendKeys(randomEmail);
      const passwordFields = await driver.findElements(By.css("input[type='password']"));
      await passwordFields[0].sendKeys("senha12345");
      await passwordFields[1].sendKeys("senha12345");
      await driver.findElement(By.xpath("//button[@type='submit']")).click();
      await driver.wait(
        until.elementLocated(By.xpath("//*[contains(text(),'sucesso')]")),
        TIMEOUT
      );
    });

    // Teste 5: Usuário aparece autenticado no header
    await test("Nome do usuário aparece no header após cadastro", async () => {
      await driver.wait(
        until.elementLocated(By.xpath("//*[contains(text(),'Teste E2E Selenium')]")),
        TIMEOUT
      );
    });

  } finally {
    await driver.quit();
    console.log(`\n📊 Resultado: ${passed} passou, ${failed} falhou`);
    if (failed > 0) process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Erro fatal no teste:", err);
  process.exit(1);
});
