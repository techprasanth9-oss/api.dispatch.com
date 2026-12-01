import type { Types } from 'mongoose';

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  jobTitle: string | null;
  timezone: string | null;
  isVerified: boolean;
  status: 'active' | 'suspended';
  lastLoginAt: Date | null;
  onboardedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOTP {
  _id: Types.ObjectId;
  email: string;
  code: string;
  purpose: 'login' | 'register';
  attempts: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export type VerifyOtpResult =
  | {
      isNewUser: true;
      registrationToken: string;
    }
  | {
      isNewUser: false;
      accessToken: string;
      refreshToken: string;
      user: IUser;
    };

export interface RegisterResult {
  accessToken: string;
  refreshToken: string;
  user: IUser;
  workspace: {
    _id: Types.ObjectId;
    name: string;
    slug: string;
  };
}
