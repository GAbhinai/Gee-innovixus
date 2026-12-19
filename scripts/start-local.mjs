import { spawn } from "node:child_process";
import { createConnection } from "node:net";
import { existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import mongoose from "mongoose";

// An extracted checkout may reuse the original private database directory.
const home = resolve(process.argv[2] || ".");
let database = join(home, ".local-mongo");
if (process.platform === "win32" && !existsSync(database)) {
  const original = "F:/geeinnovixus-main/.local-mongo";
  if (existsSync(join(original, "data/WiredTiger"))) database = original;
}
if (!existsSync(join(home, ".env.local"))) {
  throw new Error("Missing .env.local. See START-HERE.txt for setup instructions.");
}
process.loadEnvFile(join(home, ".env.local"));
const uri = process.env.MONGODB_URI;
const url = new URL(uri);
if (url.hostname !== "127.0.0.1" || url.port !== "27029") {
  throw new Error("This launcher is only for the project-local MongoDB instance.");
}

async function ready() {
  const connection = mongoose.createConnection();
  try {
    await connection.openUri(uri, {
      serverSelectionTimeoutMS: 10000, connectTimeoutMS: 10000, maxPoolSize: 1,
    });
    await connection.db.command({ ping: 1 });
    return true;
  } catch (error) {
    if (error.code === 18) throw new Error("MongoDB rejected the credentials in .env.local.");
    return false;
  } finally {
    await connection.close();
  }
}

function listening(port) {
  return new Promise((resolve, reject) => {
    const socket = createConnection({ host: "127.0.0.1", port: Number(port) });
    socket.setTimeout(5000, () => socket.destroy(new Error("Local port check timed out.")));
    socket.once("connect", () => { socket.destroy(); resolve(true); });
    socket.once("error", error => error.code === "ECONNREFUSED" ? resolve(false) : reject(error));
  });
}

if (!(await listening(url.port))) {
  const executable = join(database, "server/MongoDB/Server/8.2/bin/mongod.exe");
  if (!existsSync(executable) || !existsSync(join(database, "data/WiredTiger"))) {
    throw new Error("Existing project database not found. See README.md for first-time setup.");
  }
  console.log("Starting MongoDB from", database);
  const mongo = spawn(executable, [
    "--dbpath", join(database, "data"), "--logpath", join(database, "mongo.log"),
    "--logappend", "--bind_ip", "127.0.0.1", "--port", url.port, "--auth",
    "--wiredTigerCacheSizeGB", "0.3",
  ], { windowsHide: true, detached: true, stdio: "ignore" });
  mongo.unref();
  for (let attempt = 0; !(await listening(url.port)); attempt++) {
    if (attempt >= 180 || mongo.exitCode !== null) {
      throw new Error("MongoDB did not start. Check .local-mongo/mongo.log.");
    }
    await pause(500);
  }
}

if (!(await ready()) && !(await ready())) {
  throw new Error("MongoDB is listening but did not respond. Check .local-mongo/mongo.log and .env.local.");
}
console.log("MongoDB connected.");
const origin = "http://127.0.0.1:4301";
if (await listening(4301)) {
  const response = await fetch(origin + "/api/auth/session", { signal: AbortSignal.timeout(60000) });
  if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
    throw new Error("Port 4301 is occupied. Stop the other server before launching this copy.");
  }
  console.log("Website already running at", origin);
} else {
  const web = spawn(process.execPath, [
    "node_modules/next/dist/bin/next", "dev", "--turbopack", "--hostname", "127.0.0.1", "--port", "4301",
  ], { stdio: "inherit" });
  web.on("exit", code => { process.exitCode = code ?? 1; });
}
