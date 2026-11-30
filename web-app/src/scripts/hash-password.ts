import { hash } from "@node-rs/argon2";
import { createInterface } from "node:readline/promises";

// Prints an argon2 hash for ADMIN_PASSWORD_HASH. The password itself is never stored.
const readline = createInterface({ input: process.stdin, output: process.stderr });
const password = await readline.question("Admin password (min 12 characters): ");
readline.close();
if (password.length < 12) {
  console.error("Password too short: use at least 12 characters.");
  process.exit(1);
}
console.log(await hash(password));
