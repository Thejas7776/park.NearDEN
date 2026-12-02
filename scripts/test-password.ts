
import { hashPassword, verifyPassword } from "../lib/password";

async function main() {
  const password = "TestPassword@123";

  const hashedPassword = await hashPassword(password);

  console.log("Password hashed successfully:", hashedPassword !== password);

  const correctPassword = await verifyPassword(
    password,
    hashedPassword
  );

  const wrongPassword = await verifyPassword(
    "WrongPassword@123",
    hashedPassword
  );

  console.log("Correct password verification:", correctPassword);
  console.log("Wrong password verification:", wrongPassword);
}

main().catch(console.error);
