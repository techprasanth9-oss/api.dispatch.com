import { EspConnection, type IEspConnectionDoc } from './esp.model.js'
import { createAdapter, type EspCredentials } from './adapters/index.js'
import { encrypt, decrypt, maskSecret } from '@/utils/crypto.js'
import { AppError } from '@/utils/appError.js'
import { logActivity } from '@/modules/log/log.service.js'
import logger from '@/utils/logger.js'
import type {
    CreateEspConnectionInput,
    UpdateEspConnectionInput,
    EspCredentialsInput,
} from './esp.schema.js'

/**
 * BYO-ESP service. Handles:
 *   - CRUD over `EspConnection` docs
 *   - AES-256-GCM envelope encryption of credentials at rest
 *   - "exactly one active per workspace" invariant
 *   - Live provider verification via `validateCredentials`
 *   - Resolving the active adapter for outbound sends
 */

// ── Sanitize for API responses ──────────────────────────────────────
// Never emits plaintext credentials. `credentialsMasked` shows a hint
// (last 4 chars of api keys) so users can identify which key is stored.

function sanitize(doc: IEspConnectionDoc) {
    const creds = safelyDecrypt(doc.encryptedCredentials)
    const credentialsMasked: Record<string, string> = {}
    if (creds) {
        for (const [k, v] of Object.entries(creds)) {
            if (k === 'provider') continue
            credentialsMasked[k] = typeof v === 'string' ? maskSecret(v) : ''
        }
    }
    return {
        _id: doc._id.toString(),
        workspaceId: doc.workspaceId.toString(),
        provider: doc.provider,
        label: doc.label,
        fromEmail: doc.fromEmail,
        fromName: doc.fromName,
        credentialsMasked,
        isActive: doc.isActive,
        verifiedAt: doc.verifiedAt,
        lastError: doc.lastError,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
    }
}

function safelyDecrypt(encrypted: string): EspCredentials | null {
    try {
        return JSON.parse(decrypt(encrypted)) as EspCredentials
    } catch (err) {
        logger.error({ err }, '[esp] failed to decrypt credentials')
        return null
    }
}

// ── list ────────────────────────────────────────────────────────────

export async function list(workspaceId: string) {
    const rows = await EspConnection.find({ workspaceId }).sort({ createdAt: -1 })
    return rows.map(sanitize)
}

// ── getActiveForWorkspace ───────────────────────────────────────────
// Returns a ready-to-use provider (with decrypted creds) OR null if no
// active connection. Callers must fall back to the platform default.

export async function getActiveForWorkspace(workspaceId: string) {
    const doc = await EspConnection.findOne({ workspaceId, isActive: true })
    if (!doc) return null
    const creds = safelyDecrypt(doc.encryptedCredentials)
    if (!creds) return null
    return {
        adapter: createAdapter(creds, {
            fromEmail: doc.fromEmail,
            fromName: doc.fromName,
        }),
        connection: doc,
    }
}

// ── create ──────────────────────────────────────────────────────────

export async function create(
    workspaceId: string,
    userId: string,
    input: CreateEspConnectionInput,
) {
    // Verify credentials before persisting — no point storing broken ones
    let verifiedOk = false
    let verifyError: string | null = null
    try {
        const probe = createAdapter(input.credentials as EspCredentials, {
            fromEmail: input.fromEmail ?? null,
            fromName: input.fromName ?? null,
        })
        verifiedOk = await probe.validateCredentials()
        if (!verifiedOk) verifyError = 'Credentials rejected by provider'
    } catch (err) {
        verifyError = err instanceof Error ? err.message : 'Verification failed'
    }

    const doc = await EspConnection.create({
        workspaceId,
        provider: input.credentials.provider,
        label: input.label,
        fromEmail: input.fromEmail ?? null,
        fromName: input.fromName ?? null,
        encryptedCredentials: encrypt(JSON.stringify(input.credentials)),
        isActive: false,
        verifiedAt: verifiedOk ? new Date() : null,
        lastError: verifyError,
        createdBy: userId,
    })

    // If activate=true and verified, atomically demote the previous active
    if (input.activate && verifiedOk) {
        await setActive(workspaceId, doc._id.toString(), userId)
        const refreshed = await EspConnection.findById(doc._id)
        if (refreshed) return sanitize(refreshed)
    }

    await logActivity({
        workspaceId,
        userId,
        action: 'esp.connected',
        targetId: doc._id.toString(),
        metadata: { provider: input.credentials.provider, verified: verifiedOk },
    })

    return sanitize(doc)
}

// ── update ──────────────────────────────────────────────────────────

export async function update(
    workspaceId: string,
    connectionId: string,
    userId: string,
    input: UpdateEspConnectionInput,
) {
    const doc = await EspConnection.findOne({ _id: connectionId, workspaceId })
    if (!doc) throw AppError.notFound('EspConnection')

    if (input.label !== undefined) doc.label = input.label
    if (input.fromEmail !== undefined) doc.fromEmail = input.fromEmail
    if (input.fromName !== undefined) doc.fromName = input.fromName

    // Credential rotation — re-verify before persisting the new blob
    if (input.credentials) {
        // Provider can't change post-create — keeps things unambiguous
        if (input.credentials.provider !== doc.provider) {
            throw AppError.badRequest(
                'PROVIDER_MISMATCH',
                'Cannot change provider — delete this connection and create a new one.',
            )
        }
        const probe = createAdapter(input.credentials as EspCredentials, {
            fromEmail: doc.fromEmail,
            fromName: doc.fromName,
        })
        const ok = await probe.validateCredentials().catch(() => false)
        if (!ok) {
            throw AppError.badRequest(
                'CREDENTIALS_INVALID',
                'Provider rejected the new credentials. Not saved.',
            )
        }
        doc.encryptedCredentials = encrypt(JSON.stringify(input.credentials))
        doc.verifiedAt = new Date()
        doc.lastError = null
    }

    if (input.isActive === true) {
        await setActive(workspaceId, connectionId, userId)
        const refreshed = await EspConnection.findById(connectionId)
        if (refreshed) return sanitize(refreshed)
    } else if (input.isActive === false && doc.isActive) {
        doc.isActive = false
    }

    await doc.save()

    await logActivity({
        workspaceId,
        userId,
        action: 'esp.updated',
        targetId: connectionId,
    })

    return sanitize(doc)
}

// ── remove ──────────────────────────────────────────────────────────

export async function remove(workspaceId: string, connectionId: string, userId: string) {
    const doc = await EspConnection.findOneAndDelete({ _id: connectionId, workspaceId })
    if (!doc) throw AppError.notFound('EspConnection')

    await logActivity({
        workspaceId,
        userId,
        action: 'esp.disconnected',
        metadata: { provider: doc.provider, wasActive: doc.isActive },
    })

    return { message: 'Connection removed' }
}

// ── setActive ───────────────────────────────────────────────────────
// Atomically demote any current-active, then promote the target.
// The partial-unique index on `(workspaceId, isActive)` catches races.

export async function setActive(
    workspaceId: string,
    connectionId: string,
    userId: string,
) {
    const target = await EspConnection.findOne({ _id: connectionId, workspaceId })
    if (!target) throw AppError.notFound('EspConnection')
    if (!target.verifiedAt) {
        throw AppError.badRequest(
            'NOT_VERIFIED',
            'Verify the connection before activating it.',
        )
    }

    await EspConnection.updateMany(
        { workspaceId, isActive: true, _id: { $ne: connectionId } },
        { $set: { isActive: false } },
    )
    target.isActive = true
    await target.save()

    await logActivity({
        workspaceId,
        userId,
        action: 'esp.activated',
        targetId: connectionId,
        metadata: { provider: target.provider },
    })

    return sanitize(target)
}

// ── verify ──────────────────────────────────────────────────────────
// Re-run the credential check against the live provider. Updates
// verifiedAt / lastError on the doc.

export async function verify(workspaceId: string, connectionId: string) {
    const doc = await EspConnection.findOne({ _id: connectionId, workspaceId })
    if (!doc) throw AppError.notFound('EspConnection')

    const creds = safelyDecrypt(doc.encryptedCredentials)
    if (!creds) {
        doc.verifiedAt = null
        doc.lastError = 'Stored credentials could not be decrypted (rotate them).'
        await doc.save()
        return { ok: false, message: doc.lastError }
    }

    try {
        const adapter = createAdapter(creds, {
            fromEmail: doc.fromEmail,
            fromName: doc.fromName,
        })
        const ok = await adapter.validateCredentials()
        doc.verifiedAt = ok ? new Date() : null
        doc.lastError = ok ? null : 'Provider rejected these credentials.'
        await doc.save()
        return { ok, message: ok ? 'Credentials verified.' : doc.lastError! }
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Verification failed.'
        doc.verifiedAt = null
        doc.lastError = message
        await doc.save()
        return { ok: false, message }
    }
}
