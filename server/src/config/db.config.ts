import mongoose from 'mongoose';
import { isDemoMode } from '../utils/demoStore';

export default async function connectDB() {
    if (isDemoMode) {
        if (process.env.NODE_ENV === 'production') throw new Error('Production requires MONGO_URI');
        console.log('Demo mode. All data resets on restart.');
        return;
    }
    await mongoose.connect(process.env.MONGO_URI!, { dbName: process.env.MONGO_DB_NAME || 'shopspot' });
    console.log('MongoDB connected');
}
