import { spawnSync } from "node:child_process";
import { mkdtempSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const network = "axiom-local";
function docker(...args) {
  const result = spawnSync("docker", args, {encoding:"utf8"});
  return result.status === 0 ? result.stdout.trim() : null;
}
const context = docker("context", "inspect", "--format", "{{.Endpoints.docker.Host}}");
if (![context, process.env.DOCKER_HOST ?? context].every(host => /^(npipe|unix):/.test(host ?? ""))) {
  throw new Error("A local Docker socket is required.");
}
if (!docker("info", "--format", "{{.ServerVersion}}")) {
  throw new Error("Start the local Docker engine first.");
}
const option = "com.docker.network.bridge.host_binding_ipv4";
if (!docker("network", "inspect", network)) {
  docker("network", "create", "-o", option + "=127.0.0.1", network);
}
if (docker("network", "inspect", "--format", '{{index .Options "' + option + '"}}', network) !== "127.0.0.1") {
  throw new Error("Loopback network required");
}
const win = process.platform === "win32";
const env = {...process.env};
let folder;
if (win) {
  const exe = spawnSync("where.exe", ["docker.exe"], {encoding:"utf8"}).stdout.split(/\r?\n/)[0];
  if (!exe) throw new Error("Docker executable unavailable");
  folder = mkdtempSync(join(tmpdir(), "axiom-loopback-"));
  const compiler = join(env.SystemRoot, "Microsoft.NET", "Framework64", "v4.0.30319", "csc.exe");
  const build = spawnSync(compiler, ["/nologo", "/out:" + join(folder, "docker.exe"), join("scripts","LoopbackDocker.cs")], {stdio:"inherit"});
  if (build.status !== 0) throw new Error("Cannot ensure loopback-only ports");
  env.AXIOM_DOCKER = exe;
  const pathKey = Object.keys(env).find(key => key.toUpperCase() === "PATH");
  env[pathKey] = folder + ";" + process.env.PATH;
  if (spawnSync("where.exe", ["docker.exe"], {env,encoding:"utf8"}).stdout.split(/\r?\n/)[0] !== join(folder,"docker.exe")) {
    throw new Error("Loopback launcher unavailable");
  }
}
const result = spawnSync(win ? "cmd.exe" : "node_modules/.bin/supabase",
  [...(win ? ["/d","/c","node_modules\\.bin\\supabase.cmd"] : []), "start", "--network-id", network,
    "-x", "realtime,storage-api,imgproxy,postgres-meta,studio,edge-runtime,logflare,vector,supavisor"],
  {env, stdio:["ignore","ignore","ignore"]});
if (folder) {
  unlinkSync(join(folder,"docker.exe"));
  rmdirSync(folder);
}
if (result.status !== 0) throw new Error("Supabase local startup failed. Check Docker and available ports.");
// Check effective bindings independently of the bridge configuration.
const ids = docker("ps", "--filter", "network=" + network, "--filter", "name=_Axiom$", "-q");
if (!ids) throw new Error("Could not verify Axiom containers.");
const published = new Set();
for (const id of ids.split(/\s+/)) {
  const ports = docker("inspect", "--format", "{{json .NetworkSettings.Ports}}", id);
  if (!ports) throw new Error("Cannot inspect Axiom network bindings.");
  for (const binding of Object.values(JSON.parse(ports)).flat().filter(Boolean)) {
    if (binding.HostIp !== "127.0.0.1") {
      docker("stop", id);
      throw new Error("Unsafe Docker port binding. Check the Axiom containers.");
    }
    published.add(binding.HostPort);
  }
}
if (!["54321","54322","54324"].every(port => published.has(port))) {
  throw new Error("Missing Axiom local port");
}
console.log("Axiom local · API 54321 · PostgreSQL 54322 · Mailpit 54324");
