import { expect, test, type Page } from "@playwright/test";
import { clients } from "../local-stack.mjs";

async function mailbox(email: string, type: "invite" | "recovery") {
  const url = "http://127.0.0.1:54324/api/v1";
  for (let attempt = 0; attempt < 20; attempt++) {
    const inbox: { messages: { ID: string; To: { Address: string }[] }[] } =
      await (await fetch(url + "/messages")).json();
    for (const item of inbox.messages.filter(m => m.To.some(to => to.Address === email))) {
      const message: { HTML: string } = await (await fetch(url + "/message/" + item.ID)).json();
      const match = message.HTML.match(new RegExp("/reset-password#" + type + "=[a-zA-Z0-9_-]+"));
      if (match) return match[0];
    }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error("Expected local message missing");
}

async function setPassword(page: Page, link: string, value: string) {
  await page.goto(link);
  await expect(page).toHaveURL(/\/reset-password$/);
  await page.locator("#password").fill(value);
  await page.locator("input[name=confirm]").fill(value);
  await page.getByRole("button", {name:"Establecer contraseña"}).click();
  await expect(page.getByRole("status")).toContainText("Contraseña actualizada");
}

test("local invitation, recovery and isolated sign in", async ({page}) => {
  const {admin} = clients();
  const email = crypto.randomUUID()+"@example.com";
  const invite = await admin.auth.admin.inviteUserByEmail(email);
  if (!invite.data.user) throw new Error("Invitation failed");
  try {
    await setPassword(page, await mailbox(email, "invite"), crypto.randomUUID()+"Aa3!");
    await page.goto("/forgot-password");
    await page.locator("input[name=email]").fill(email);
    await page.getByText("Enviar enlace").click();
    await expect(page.getByRole("status")).toContainText("recibirás instrucciones");
    const updated = crypto.randomUUID()+"Aa3!";
    await setPassword(page, await mailbox(email, "recovery"), updated);
    await page.goto("/login");
    await page.locator("input[name=email]").fill(email);
    await page.locator("#password").fill(updated);
    await page.getByText("Entrar", { exact: true }).click();
    await expect(page).toHaveURL(/\/onboarding$/);
  } finally {
    expect((await admin.auth.admin.deleteUser(invite.data.user.id)).error).toBeNull();
  }
});
