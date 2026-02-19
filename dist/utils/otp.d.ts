/**
 * Generate a random 6-digit OTP string.
 *
 *   generateOtp()  →  '482917'
 */
export declare function generateOtp(): string;
/**
 * Hash an OTP with bcrypt before storing.
 * Never store the plaintext OTP.
 */
export declare function hashOtp(code: string): Promise<string>;
/**
 * Compare a plaintext OTP against its bcrypt hash.
 */
export declare function verifyOtp(code: string, hash: string): Promise<boolean>;
