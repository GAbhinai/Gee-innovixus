import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";

test("updating credentials keeps the administrator ID and revokes old sessions", async t => {
  // Only use test doubles. Never provision or edit a real account from this test.
  const before = { ...process.env };
  const argv = process.argv;
  t.after(() => {
    process.argv = argv;
    process.env = before;
  });
  process.env = {
    MONGODB_URI: "mongodb://127.0.0.1:1/test",
    ADMIN_EMAIL: "NewAdmin@example.com",
    ADMIN_PASSWORD: "fixture-only-credential",
  };
  process.argv = ["node", "provision-admin.mjs", "--update-admin"];
  t.mock.method(process, "loadEnvFile", () => {});
  t.mock.method(mongoose, "connect", async () => {});
  t.mock.method(mongoose, "disconnect", async () => {});
  t.mock.method(User, "find", () => ({ limit: async () => [{ _id: "existing" }] }));
  t.mock.method(User, "exists", async () => null);
  t.mock.method(User, "createIndexes", async () => {});
  const update = t.mock.method(User, "updateOne", async () => ({ matchedCount: 1 }));
  await import("../scripts/provision-admin.mjs");
  assert.equal(update.mock.callCount(), 1);
  const [filter, change, options] = update.mock.calls[0].arguments;
  assert.deepEqual(filter, { _id: "existing", role: "admin" });
  assert.equal(options.runValidators, true);
  assert.equal(change.$set.email, "newadmin@example.com");
  assert.equal(change.$inc.loginVersion, 1);
  assert.equal(await bcrypt.compare(process.env.ADMIN_PASSWORD, change.$set.passwordHash), true);
});
