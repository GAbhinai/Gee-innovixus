import test from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";
import { changeCredentials } from "../src/lib/admin-credentials.js";

test("admin login updates verify ownership, hash passwords and revoke sessions", async t => {
  const currentPassword = "temporary-test-account";
  const newPassword = "new-test-password";
  const user = { email: "old@example.com", passwordHash: await bcrypt.hash(currentPassword, 4) };
  const body = { email: "NEW@example.com", currentPassword, newPassword, confirmPassword: newPassword };
  t.mock.method(User, "findOne", filter => {
    assert.deepEqual(filter, { _id: "self", isActive: true, role: "admin" });
    return { select: async () => user };
  });
  const write = t.mock.method(User, "updateOne", async () => ({ matchedCount: 1 }));
  for (const invalid of [
    { currentPassword: "wrong" }, { confirmPassword: "" }, { email: "invalid" },
    { newPassword: "short", confirmPassword: "short" },
    { newPassword: "€".repeat(25), confirmPassword: "€".repeat(25) },
  ]) {
    assert.ok((await changeCredentials("self", { ...body, ...invalid }))[0] >= 400);
  }
  assert.equal(write.mock.callCount(), 0);
  assert.equal((await changeCredentials("self", body))[0], 200);
  const [filter, update] = write.mock.calls[0].arguments;
  assert.equal(filter.passwordHash, user.passwordHash);
  assert.equal(filter._id, "self");
  assert.equal(update.$set.email, "new@example.com");
  assert.equal(update.$inc.loginVersion, 1);
  assert.ok(await bcrypt.compare(newPassword, update.$set.passwordHash));
  assert.equal((await changeCredentials("self", { email: body.email, currentPassword }))[0], 200);
  assert.deepEqual(write.mock.calls[1].arguments[1].$set, { email: "new@example.com" });
  write.mock.mockImplementation(async () => { throw { code: 11000 }; });
  assert.equal((await changeCredentials("self", { email: body.email, currentPassword }))[0], 409);
});
