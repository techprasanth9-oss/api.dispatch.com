import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi'
import {
    createEspConnectionSchema,
    updateEspConnectionSchema,
    EspConnectionData,
    EspVerifyData,
} from './esp.schema.js'
import {
    handleList,
    handleCreate,
    handleUpdate,
    handleDelete,
    handleActivate,
    handleVerify,
} from './esp.controller.js'
import { authMiddleware } from '@/middleware/auth.middleware.js'
import { workspaceMiddleware } from '@/middleware/workspace.middleware.js'
import { rbac } from '@/middleware/rbac.middleware.js'
import { successSchema } from '@/openapi/schemas.js'
import { commonErrors } from '@/openapi/helpers.js'
import type { AppEnv } from '@/types/context.js'

// All ESP routes: authed + workspace-scoped + admin-only (credentials are sensitive)
const espRoutes = new OpenAPIHono<AppEnv>()
espRoutes.use('*', authMiddleware, workspaceMiddleware, rbac('admin'))

espRoutes.openapi(
    createRoute({
        method: 'get',
        path: '/',
        tags: ['ESP'],
        summary: 'List workspace ESP connections',
        security: [{ BearerAuth: [] }],
        responses: {
            200: {
                description: 'Connections retrieved',
                content: {
                    'application/json': {
                        schema: successSchema(z.array(EspConnectionData), 'EspListResponse'),
                    },
                },
            },
            ...commonErrors,
        },
    }),
    handleList as any,
)

espRoutes.openapi(
    createRoute({
        method: 'post',
        path: '/',
        tags: ['ESP'],
        summary: 'Connect an ESP (verifies credentials before saving)',
        security: [{ BearerAuth: [] }],
        request: {
            body: {
                content: { 'application/json': { schema: createEspConnectionSchema } },
            },
        },
        responses: {
            201: {
                description: 'Connection created',
                content: {
                    'application/json': {
                        schema: successSchema(EspConnectionData, 'EspCreateResponse'),
                    },
                },
            },
            ...commonErrors,
        },
    }),
    handleCreate as any,
)

espRoutes.openapi(
    createRoute({
        method: 'patch',
        path: '/{id}',
        tags: ['ESP'],
        summary: 'Update label / from / credentials on an ESP connection',
        security: [{ BearerAuth: [] }],
        request: {
            params: z.object({ id: z.string() }),
            body: {
                content: { 'application/json': { schema: updateEspConnectionSchema } },
            },
        },
        responses: {
            200: {
                description: 'Connection updated',
                content: {
                    'application/json': {
                        schema: successSchema(EspConnectionData, 'EspUpdateResponse'),
                    },
                },
            },
            ...commonErrors,
        },
    }),
    handleUpdate as any,
)

espRoutes.openapi(
    createRoute({
        method: 'delete',
        path: '/{id}',
        tags: ['ESP'],
        summary: 'Remove an ESP connection',
        security: [{ BearerAuth: [] }],
        request: { params: z.object({ id: z.string() }) },
        responses: {
            200: {
                description: 'Connection removed',
                content: {
                    'application/json': {
                        schema: successSchema(z.object({ message: z.string() }), 'EspDeleteResponse'),
                    },
                },
            },
            ...commonErrors,
        },
    }),
    handleDelete as any,
)

espRoutes.openapi(
    createRoute({
        method: 'post',
        path: '/{id}/activate',
        tags: ['ESP'],
        summary: 'Make this the active ESP for the workspace',
        security: [{ BearerAuth: [] }],
        request: { params: z.object({ id: z.string() }) },
        responses: {
            200: {
                description: 'Connection activated',
                content: {
                    'application/json': {
                        schema: successSchema(EspConnectionData, 'EspActivateResponse'),
                    },
                },
            },
            ...commonErrors,
        },
    }),
    handleActivate as any,
)

espRoutes.openapi(
    createRoute({
        method: 'post',
        path: '/{id}/verify',
        tags: ['ESP'],
        summary: 'Re-verify stored credentials against the provider',
        security: [{ BearerAuth: [] }],
        request: { params: z.object({ id: z.string() }) },
        responses: {
            200: {
                description: 'Verification result',
                content: {
                    'application/json': {
                        schema: successSchema(EspVerifyData, 'EspVerifyResponse'),
                    },
                },
            },
            ...commonErrors,
        },
    }),
    handleVerify as any,
)

export default espRoutes
