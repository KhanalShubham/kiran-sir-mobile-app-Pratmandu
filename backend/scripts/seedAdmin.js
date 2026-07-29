import dotenv from "dotenv";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import * as UserModule from "../src/models/User.js";

dotenv.config();

const User = UserModule.default || UserModule.User;

const email = (process.env.ADMIN_EMAIL || "admin@gmail.com").toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD || "Admin@123";
const fullname = process.env.ADMIN_NAME || "Admin";

async function run() {
  await connectDB();

  const passwordHash = await bcrypt.hash(password, 10);
  const existing = await User.findOne({ email });

  if (existing) {
    existing.passwordHash = passwordHash;
    existing.role = "admin";
    existing.fullname = existing.fullname || fullname;
    await existing.save();
    console.log(`Updated existing user to admin: ${email}`);
  } else {
    await User.create({ fullname, email, passwordHash, role: "admin" });
    console.log(`Created admin user: ${email}`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("Seed admin failed:", err.message);
  process.exit(1);
});
