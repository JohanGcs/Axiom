import { expect, it } from "vitest";
import { email, password, profile, token } from "./validation";

const valid = { theme: "auto", locale: "es", timezone: "America/Bogota", version: 0 };
it("validates local account input", () => {
  expect(email.safeParse(" demo@example.com ").success).toBe(true);
  expect(email.safeParse("wrong").success).toBe(false);
  expect(password.safeParse("x".repeat(11)).success).toBe(false);
  expect(password.safeParse("x".repeat(129)).success).toBe(false);
  expect(token.safeParse({type:"signup",hash:"a".repeat(64)}).success).toBe(false);
  expect(token.safeParse({type:"invite",hash:"bad"}).success).toBe(false);
});
it.each(["UTC","Europe/Madrid","America/Bogota"])("accepts %s", timezone => {
  expect(profile.safeParse({...valid, timezone}).success).toBe(true);
});
it.each([{user_id:"other"},{planning_revision:1},{version:-1},{timezone:"-05:00"},
  {timezone:"Invalid/Zone"},{locale:"browser"},{theme:"unknown"}])("rejects %o", patch => {
  expect(profile.safeParse({...valid,...patch}).success).toBe(false);
});
