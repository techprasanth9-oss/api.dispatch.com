import mongoose, { type Document } from 'mongoose';
export interface IUserDocument extends Document {
    name: string;
    email: string;
    phone: string | null;
    avatar: string | null;
    isVerified: boolean;
    status: 'active' | 'suspended';
    lastLoginAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
export declare const User: mongoose.Model<IUserDocument, {}, {}, {}, mongoose.Document<unknown, {}, IUserDocument, {}, {}> & IUserDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export interface IOTPDocument extends Document {
    email: string;
    code: string;
    purpose: 'login' | 'register';
    attempts: number;
    expiresAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
export declare const OTP: mongoose.Model<IOTPDocument, {}, {}, {}, mongoose.Document<unknown, {}, IOTPDocument, {}, {}> & IOTPDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
