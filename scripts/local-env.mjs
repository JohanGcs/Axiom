import { keys } from "../tests/local-stack.mjs";
import { writeFileSync } from "node:fs";

const { PUBLISHABLE_KEY } = keys();
writeFileSync(".env.local", "SUPABASE_PUBLISHABLE_KEY=" + PUBLISHABLE_KEY + "\n", {flag:"wx"});
console.log("Axiom: .env.local configured with the local publishable key.");
