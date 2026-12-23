import { clients } from "../tests/local-stack.mjs";
const email = process.argv[2];
if (!/^[a-z0-9._-]+@example\.com$/i.test(email)) throw new Error("Use a synthetic @example.com address");
const {admin} = clients();
const {error} = await admin.auth.admin.inviteUserByEmail(email);
if (error) throw new Error("Local invitation failed");
console.log("Check the local mailbox at http://127.0.0.1:54324");
