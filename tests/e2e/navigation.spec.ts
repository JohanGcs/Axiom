import { expect, test as base, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { clients, fixture } from "../local-stack.mjs";

type Account = Awaited<ReturnType<typeof fixture>>;
const test = base.extend<{ account: Account }>({
  account: async ({}, runTest) => {
    const {admin} = clients();
    const user = await fixture(admin);
    try { await runTest(user); }
    finally { expect((await admin.auth.admin.deleteUser(user.id)).error).toBeNull(); }
  },
});

async function login(page: Page, user: Account) {
  await page.goto("/login");
  await page.locator("input[name=email]").fill(user.email);
  await page.locator("#password").fill(user.password);
  await page.getByRole("button", {name:"Entrar"}).click();
}

test.beforeEach(async ({page, account}) => {
  await login(page, account);
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByLabel("Zona horaria").selectOption("UTC");
  await page.getByText("Guardar y continuar").click();
  await expect(page).toHaveURL(/\/today$/);
});

test("another session cannot overwrite a newer profile", async ({browser, page, account, baseURL}) => {
  const other = await browser.newPage({baseURL, locale:"es-CO"});
  try {
    await login(other, account);
    await expect(other).toHaveURL(/\/today$/);
    await other.goto("/settings");
    await page.goto("/settings");
    await page.getByLabel("Zona horaria").selectOption("America/Bogota");
    await page.getByText("Guardar cambios").click();
    await expect(page.getByRole("status")).toContainText("Cambios guardados");
    await other.getByText("Guardar cambios").click();
    await expect(other.getByRole("status")).toContainText("Tu perfil cambió");
    await other.getByText("Recargar", {exact:true}).click();
    await expect(other.getByLabel("Zona horaria")).toHaveValue("America/Bogota");
  } finally { await other.close(); }
});

test("a lost session blocks a pending write and private responses are not cached", async ({page, context}) => {
  const response = await page.goto("/settings");
  expect(response?.headers()["cache-control"]).toContain("no-store");
  const sessionCookies = (await context.cookies()).filter(cookie => cookie.name.startsWith("sb-"));
  expect(sessionCookies.length).toBeGreaterThan(0);
  expect(sessionCookies.every(cookie => cookie.httpOnly)).toBe(true);
  await page.getByLabel("Zona horaria").selectOption("America/Bogota");
  await context.clearCookies({ name: /^sb-/ });
  await page.getByText("Guardar cambios").click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator(".identity")).toHaveCount(0);
});

test("sign out prevents restoring a private page", async ({page}) => {
  const sibling = await page.context().newPage();
  await sibling.goto("/settings");
  await expect(sibling.locator(".identity")).toBeVisible();
  await page.goto("/settings");
  await expect(page.locator(".identity")).toContainText("@example.com");
  await page.getByText("Cerrar sesión").click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(sibling).toHaveURL(/\/login$/);
  await page.goBack();
  await expect(page.locator(".identity")).toHaveCount(0);
  await page.goto("/settings");
  await expect(page).toHaveURL(/\/login$/);
});

async function checkAccessibility(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
}

test("routes, history, rail, keyboard and 404", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/today$/);
  await checkAccessibility(page);
  await page.keyboard.press("Tab");
  await expect(page.getByText("Saltar al contenido")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  for (const path of ["calendar", "tasks", "projects", "focus", "insights", "today"]) {
    await page.locator('aside a[href="/' + path + '"]').click();
    await expect(page).toHaveURL(new RegExp("/" + path + "$"));
    await expect(page.locator("aside [aria-current]")).toHaveAttribute("href", "/" + path);
    await expect(page.getByText("En desarrollo")).toBeVisible();
    await expect(page.locator("main button")).toHaveCount(0);
  }
  await page.goBack();
  await expect(page).toHaveURL(/\/insights$/);
  await page.goForward();
  await page.getByRole("button", { name: "Contraer navegación" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Expandir navegación" })).toBeVisible();
  await page.goto("/planner");
  await expect(page.locator("h1")).toHaveText("Planificador");
  expect((await page.goto("/missing"))?.status()).toBe(404);
  await page.getByText("Volver a Hoy").click();
  await expect(page).toHaveURL(/\/today$/);
});

test("theme, language and reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/settings");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(9, 9, 11)");
  await page.getByText("Claro", {exact: true}).click();
  await page.getByLabel("Idioma de la interfaz").selectOption("en");
  await page.getByText("Guardar cambios").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.reload();
  await expect(page.getByText("Appearance")).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(250, 250, 250)");
  await checkAccessibility(page);
  await page.getByText("Dark", {exact: true}).click();
  await page.getByText("Save changes").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByLabel("Interface language").selectOption("browser");
  await page.getByText("Save changes").click();
  await expect(page.getByText("Apariencia")).toBeVisible();
  await checkAccessibility(page);
});

test("unavailable storage and malformed cookie", async ({page, context, baseURL}) => {
  await context.addCookies([{name:"axiom-theme", value:"invalid", url:baseURL}]);
  await page.addInitScript(() => {
    Object.defineProperty(document, "cookie", { get: () => "", set: () => {} });
    Object.defineProperty(window, "localStorage", { get: () => { throw new Error("blocked"); } });
  });
  await page.goto("/settings");
  await expect(page.locator("html")).toHaveAttribute("data-theme","auto");
  await page.getByText("Oscuro", {exact:true}).click();
  await page.getByText("Guardar cambios").click();
  await expect(page.getByText(/No se pudo guardar/)).toBeVisible();
  await page.getByRole("button", {name:"Contraer navegación"}).click();
  await expect(page.getByRole("button", {name:"Expandir navegación"})).toBeVisible();
});

test("tablet and mobile dialogs, keyboard and breakpoint", async ({page}) => {
  await page.setViewportSize({width:390, height:844});
  await page.goto("/today");
  const more = page.getByRole("button", {name:"Más"});
  const dialog = page.getByRole("dialog");
  await more.click();
  await expect(dialog).toBeVisible();
  await checkAccessibility(page);
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  await more.click();
  await dialog.getByText("Ajustes").click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(dialog).toBeHidden();
  await more.click();
  await page.setViewportSize({width:768, height:1024});
  await expect(dialog).toBeHidden();
  await page.getByRole("button", {name:"Expandir navegación"}).click();
  await dialog.getByText("Tareas").click();
  await expect(page).toHaveURL(/\/tasks$/);
});

for (const language of ["es", "en"]) {
  for (const colorScheme of ["dark", "light"] as const) {
    test("layout " + language + " " + colorScheme, async ({ page }, info) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto("/settings");
      await page.getByLabel("Idioma de la interfaz").selectOption(language);
      await page.getByText("Guardar cambios").click();
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      for (const width of [360,390,767,768,1023,1024,1280,1440,1920]) {
        await page.setViewportSize({width, height: width === 768 ? 1024 : 844});
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        if (language === "es" && [390,768,1440].includes(width)) {
          await page.screenshot({path:info.outputPath(width + ".png")});
        }
      }
    });
  }
}
