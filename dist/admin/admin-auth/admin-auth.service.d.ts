interface AdminTokenPayload {
    sub: string;
    role: 'super_admin';
}
export declare function login(email: string, password: string): Promise<{
    accessToken: string;
    refreshToken: string;
    admin: {
        id: string;
        name: string;
        email: string;
    };
}>;
export declare function refresh(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
}>;
export declare function getMe(adminId: string): Promise<{
    id: string;
    name: string;
    email: string;
    status: string;
    createdAt: Date;
}>;
export declare function verifyAdminToken(token: string): AdminTokenPayload;
export {};
