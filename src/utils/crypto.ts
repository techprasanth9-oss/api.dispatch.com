import crypto from 'node:crypto'
import { env } from '@/config/env.js'
import logger from './logger.js'

/**
 * Envelope encryption for BYO-ESP credentials.
 *
 * Uses AES-256-GCM. The output is a colon-delimited base64 string:
 *   `${iv}:${authTag}:${ciphertext}`
 *
 * ENCRYPTION_KEY must be a 32-byte value hex-encoded (64 chars).
 *   Generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
 *
 * Dev-mode fallback: if NODE_ENV=development and no key is set, we derive
 * a stable dev key from a fixed seed + JWT_SECRET so restart doesn't lose
 * data — but log a warning. In production this always errors.
 */

const ALGO = 'aes-256-gcm'
const KEY_BYTES = 32

let _key: Buffer | null = null

function getKey(): Buffer {
    if (_key) return _key

    const raw = env.ENCRYPTION_KEY
    if (raw && /^[0-9a-fA-F]{64}$/.test(raw)) {
        _key = Buffer.from(raw, 'hex')
        return _key
    }

    if (env.NODE_ENV === 'production') {
        throw new Error(
            'ENCRYPTION_KEY missing or invalid. Set it to a 32-byte hex string (64 chars). ' +
                'Generate with: `node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"`',
        )
    }

    // Dev fallback — derived, so encrypted values persist across restarts
    logger.warn(
        '[crypto] Using dev-fallback ENCRYPTION_KEY. Set a real key in .env before production!',
    )
    _key = crypto.createHash('sha256').update(`mailix-dev::${env.JWT_SECRET}`).digest()
    return _key
}

/** Encrypt a string. Returns a colon-delimited base64 payload. */
export function encrypt(plaintext: string): string {
    const key = getKey()
    const iv = crypto.randomBytes(12) // 96-bit IV is the GCM sweet spot
    const cipher = crypto.createCipheriv(ALGO, key, iv)
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
    const authTag = cipher.getAuthTag()
    return [
        iv.toString('base64'),
        authTag.toString('base64'),
        encrypted.toString('base64'),
    ].join(':')
}

/** Decrypt a payload produced by `encrypt`. Throws if tampered or wrong key. */
export function decrypt(payload: string): string {
    if (!payload) throw new Error('decrypt: empty payload')
    const parts = payload.split(':')
    if (parts.length !== 3) throw new Error('decrypt: malformed payload')

    const key = getKey()
    const [ivB64, tagB64, dataB64] = parts
    const iv = Buffer.from(ivB64, 'base64')
    const authTag = Buffer.from(tagB64, 'base64')
    const data = Buffer.from(dataB64, 'base64')

    const decipher = crypto.createDecipheriv(ALGO, key, iv)
    decipher.setAuthTag(authTag)
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
}

/** Masks a credential for UI display — keeps last 4 chars visible. */
export function maskSecret(value: string): string {
    if (!value) return ''
    if (value.length <= 4) return '••••'
    return `${'•'.repeat(Math.min(value.length - 4, 20))}${value.slice(-4)}`
}

/** Constant-time comparison of two hex digests (e.g. HMAC signatures). */
export function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}
