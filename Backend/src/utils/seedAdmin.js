import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/database.js';
import User from '../models/User.js';

const seedAdmin = async () => {
  await connectDB();

  const email = process.env.ADMIN_EMAIL;
  const existing = await User.findOne({ email });

  if (existing) {
    console.log('Admin already exists');
  } else {
    const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    await User.create({
      name: process.env.ADMIN_NAME || 'Admin',
      email,
      password,
      role: 'admin',
    });
    console.log('Admin user created');
  }

  await disconnectDB();
};

seedAdmin();