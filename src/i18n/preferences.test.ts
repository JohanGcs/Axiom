import { expect, it } from "vitest";
import { preferences } from "./preferences";
import { activeSection } from "../components/navigation";

it("prefers valid local choices over browser defaults", () => {
  expect(preferences("dark", "es", "en")).toEqual({ theme: "dark", language: "es", browser: "en" });
  expect(preferences("light", "en").theme).toBe("light");
});

it("ignores invalid or missing cookies", () => {
  expect(preferences("__proto__", "fr", "en-US")).toEqual({ theme: "auto", language: "browser", browser: "en" });
  expect(preferences()).toEqual({ theme: "auto", language: "browser", browser: "es" });
});

it("matches route segments without accepting similar prefixes", () => {
  expect(activeSection("/tasks/123")).toBe("tasks");
  expect(activeSection("/tasksuffix")).toBeUndefined();
  expect(activeSection("/constructor")).toBeUndefined();
});
