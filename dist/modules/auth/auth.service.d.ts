import type { IUser, VerifyOtpResult, RegisterResult, AuthTokens } from './auth.types.js';
export declare function sendOtp(email: string): Promise<{
    message: string;
}>;
export declare function verifyOtp(email: string, code: string): Promise<VerifyOtpResult>;
export declare function register(registrationToken: string, name: string, email: string, workspaceName: string): Promise<RegisterResult>;
export declare function refreshTokens(refreshToken: string): Promise<AuthTokens>;
export declare function logout(refreshToken: string): Promise<{
    message: string;
}>;
export declare function getMe(userId: string): Promise<IUser>;
export declare function updateMe(userId: string, data: {
    name?: string;
    phone?: string;
    avatar?: string;
}): Promise<IUser>;
