import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("anonymous requests cannot access workspace or onboarding", async ({page}) => {
  for (const route of ["today","settings","planner","calendar","tasks","projects","focus","insights","onboarding"]) {
    await page.goto("/"+route);
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.locator("input[name=password]")).toBeVisible();
    await expect(page.locator("nav")).toHaveCount(0);
  }
});

for (const width of [390, 1440]) {
  test("login, translations and recovery at " + width, async ({page},info) => {
    await page.setViewportSize({width,height:844});
    await page.emulateMedia({colorScheme:width === 1440 ? "dark" : "light"});
    await page.goto("/login");
    await expect(page.locator("input[name=email]")).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.getByText("Iniciar sesión")).toBeVisible();
    await page.screenshot({path:info.outputPath("login.png")});
    await page.getByRole("button",{name:"Mostrar contraseña"}).click();
    await expect(page.locator("#password")).toHaveAttribute("type","text");
    await page.locator("select").selectOption("en");
    await expect(page.locator("html")).toHaveAttribute("lang","en");
    await expect(page.locator("body")).not.toHaveText(/undefined/);
    const { violations } = await new AxeBuilder({page}).analyze();
    expect(violations.map(v=>v.id)).toEqual([]);
    await page.getByText("Forgot your password?").click();
    await expect(page.locator("input[type=email]")).toBeVisible();
    await page.goto("/reset-password#invite=invalid");
    await expect(page).toHaveURL(/\/reset-password$/);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
