import bcrypt from 'bcryptjs';
const SALT_ROUNDS = 10;
/**
 * Generate a random 6-digit OTP string.
 *
 *   generateOtp()  →  '482917'
 */
export function generateOtp() {
    return Math.floor(100_000 + Math.random() * 900_000).toString();
}
/**
 * Hash an OTP with bcrypt before storing.
 * Never store the plaintext OTP.
 */
export function hashOtp(code) {
    return bcrypt.hash(code, SALT_ROUNDS);
}
/**
 * Compare a plaintext OTP against its bcrypt hash.
 */
export function verifyOtp(code, hash) {
    return bcrypt.compare(code, hash);
}
