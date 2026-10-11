import mongoose from "mongoose";
import jwt from 'jsonwebtoken';
import bcrypt from "bcryptjs";
import User from '../models/user.model.js';
import Category from '../models/category.model.js';
import { JWT_ACCESS_SECRET, JWT_ACCESS_EXPIRY, JWT_REFRESH_SECRET, JWT_REFRESH_EXPIRY } from "../config/env.js";
import client from '../config/redis.js';
import { AppError } from '../utils/AppError.js';

export const generateTokens = async (userId) => {
    const accessToken = jwt.sign({ userId: userId }, JWT_ACCESS_SECRET, { expiresIn: JWT_ACCESS_EXPIRY });
    const refreshToken = jwt.sign({ userId: userId }, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRY });

    // redis client here
    // Store in redis container TTL for 7days
    await client.set(refreshToken, userId, 'EX', 7 * 24 * 60 * 60); // Expries after 7 days

    return { accessToken, refreshToken };
}

export const register = async ({ username, email, password }) => {

    // Validate required fields
    if (!username || !email || !password) {
        throw new AppError('Username, email, and password are required', 400, 'VALIDATION_ERROR');
    }

    // Validate password length
    if (password.length < 8) {
        throw new AppError('Password must be at least 8 characters', 400, 'VALIDATION_ERROR');
    }

    const session = await mongoose.startSession();
    try{
        session.startTransaction();

        const existingUser = await User.findOne({ email });
        if (existingUser){
            throw new AppError('User already exists', 409, 'USER_EXISTS');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const [newUser] = await User.create([{ username, email, passwordHash: hashedPassword }], {session});
        const defaultCategory = await Category.create([{
            userId: newUser._id,
            name:'General',
            icon:'📁',
            color:'#1A56DB',
            isSystem:false
        }], {session});

        const { accessToken, refreshToken } = await generateTokens(newUser._id);

        await session.commitTransaction();
        return { user: newUser, accessToken, refreshToken };
    }
    catch(error){
        await session.abortTransaction();
        throw error;
    }

    finally{
        session.endSession();
    }
};

export const login = async ({ email, password }) => {
    // Validate required fields
    if (!email || !password) {
        throw new AppError('Email and password are required', 400, 'VALIDATION_ERROR');
    }

    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user){
        throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    const checkPassword = await bcrypt.compare(password, user.passwordHash);
    if (!checkPassword){
        throw new AppError('Invalid Password', 401, 'INVALID_PASSWORD');
    }

    const { accessToken, refreshToken } = await generateTokens(user._id);
    return { user, accessToken, refreshToken };
};

export const signOut = async ( userId ) => {

};