import { param } from '@/utils/params.js';
import type { Context } from 'hono'
import * as espService from './esp.service.js'
import { success } from '@/utils/response.js'
import type { AppEnv } from '@/types/context.js'
import type {
    CreateEspConnectionInput,
    UpdateEspConnectionInput,
} from './esp.schema.js'

export async function handleList(c: Context<AppEnv>) {
    const wsId = param(c, 'wsId')
    const rows = await espService.list(wsId)
    return c.json(success(rows, 'ESP connections retrieved'), 200)
}

export async function handleCreate(c: Context<AppEnv>) {
    const wsId = param(c, 'wsId')
    const userId = c.get('userId')
    const input = c.req.valid('json' as never) as CreateEspConnectionInput
    const row = await espService.create(wsId, userId, input)
    return c.json(success(row, 'ESP connection created'), 201)
}

export async function handleUpdate(c: Context<AppEnv>) {
    const wsId = param(c, 'wsId')
    const id = param(c, 'id')
    const userId = c.get('userId')
    const input = c.req.valid('json' as never) as UpdateEspConnectionInput
    const row = await espService.update(wsId, id, userId, input)
    return c.json(success(row, 'ESP connection updated'), 200)
}

export async function handleDelete(c: Context<AppEnv>) {
    const wsId = param(c, 'wsId')
    const id = param(c, 'id')
    const userId = c.get('userId')
    const result = await espService.remove(wsId, id, userId)
    return c.json(success(result, 'ESP connection removed'), 200)
}

export async function handleActivate(c: Context<AppEnv>) {
    const wsId = param(c, 'wsId')
    const id = param(c, 'id')
    const userId = c.get('userId')
    const row = await espService.setActive(wsId, id, userId)
    return c.json(success(row, 'ESP connection activated'), 200)
}

export async function handleVerify(c: Context<AppEnv>) {
    const wsId = param(c, 'wsId')
    const id = param(c, 'id')
    const result = await espService.verify(wsId, id)
    return c.json(success(result, result.ok ? 'Verified' : 'Verification failed'), 200)
}
