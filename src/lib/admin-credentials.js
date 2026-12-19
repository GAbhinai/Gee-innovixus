import bcrypt from "bcryptjs";
import User from "../models/User.js";

export async function changeCredentials(id, body) {
  const { email, currentPassword, newPassword = "", confirmPassword = "" } = body ?? {};
  if (typeof email !== "string" || email.length > 254 ||
      !/^[\w.-]+@[\w.-]+\.[a-z]{2,63}$/i.test(email.trim())) {
    return [400, "Enter a valid login email."];
  }
  if (typeof currentPassword !== "string" || !currentPassword ||
      Buffer.byteLength(currentPassword) > 72) {
    return [400, "Enter your current password."];
  }
  if (typeof newPassword !== "string" || newPassword !== confirmPassword) {
    return [400, "The new passwords do not match."];
  }
  if (newPassword && (newPassword.length < 12 || Buffer.byteLength(newPassword) > 72)) {
    return [400, "Use at least 12 characters and no more than 72 UTF-8 bytes."];
  }

  const filter = { _id: id, isActive: true, role: "admin" };
  const user = await User.findOne(filter).select("+passwordHash");
  if (!user?.passwordHash || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    return [403, "The current password is incorrect."];
  }
  const changes = { email: email.trim().toLowerCase() };
  if (newPassword === currentPassword) return [400, "Choose a different password."];
  if (!newPassword && changes.email === user.email) return [400, "Change your email or password first."];
  if (newPassword) changes.passwordHash = await bcrypt.hash(newPassword, 12);

  try {
    // Reject stale submissions if another session changed the login meanwhile.
    const result = await User.updateOne(
      { ...filter, email: user.email, passwordHash: user.passwordHash },
      { $set: changes, $inc: { loginVersion: 1 } },
      { runValidators: true }
    );
    if (!result.matchedCount) return [409, "Login details changed. Please sign in again."];
    return [200, "Login updated. Sign in again."];
  } catch (error) {
    if (error.code === 11000) return [409, "That email is already in use."];
    if (error.name === "ValidationError") return [400, "Enter a valid login email."];
    throw error;
  }
}
