import mongoose from 'mongoose';
import { MONGO_URI, NODE_ENV } from './env.js';

let isConnected = false;

const connectToDatabase = async () => {
    if (isConnected) return;

    if (!MONGO_URI){
        throw new Error('PLEASE Define A MONGO_URI environment variable within env<development/production>.local');
    }

    try{
        await mongoose.connect(MONGO_URI);
        isConnected = true;
        console.log(`Connected to database in ${NODE_ENV} mode`);
    }
    catch(error){
        console.error('Error connecting to database: ', error);
        process.exit(1);
    }
}

// For testing: allow resetting connection state
export const resetConnection = () => {
    isConnected = false;
};

export default connectToDatabase;