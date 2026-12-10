import mongoose from 'mongoose';
import env  from './environment.js';

export const connectDB = async () => {
  if (!env.mongoUri) {
    throw new Error('MongoDB connection string is not defined in the environment');
  }
  await mongoose.connect(env.mongoUri);
};

export const disconnectDB = async () => {
  await mongoose.connection.close();
};