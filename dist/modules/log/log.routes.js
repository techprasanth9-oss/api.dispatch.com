import { OpenAPIHono, createRoute } from '@hono/zod-openapi';
import { handleList } from './log.controller.js';
import { listLogsQuerySchema, LogItemData } from './log.schema.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { workspaceMiddleware } from '../../middleware/workspace.middleware.js';
import { rbac } from '../../middleware/rbac.middleware.js';
import { paginatedSchema } from '../../openapi/schemas.js';
import { commonErrors } from '../../openapi/helpers.js';
const logRoutes = new OpenAPIHono();
logRoutes.use('*', authMiddleware, workspaceMiddleware);
const listLogsRoute = createRoute({
    method: 'get',
    path: '/',
    tags: ['Activity Logs'],
    summary: 'List workspace activity logs',
    security: [{ BearerAuth: [] }],
    middleware: [rbac('admin')],
    request: { query: listLogsQuerySchema },
    responses: {
        200: { description: 'Logs retrieved', content: { 'application/json': { schema: paginatedSchema(LogItemData, 'LogListResponse') } } },
        ...commonErrors,
    },
});
logRoutes.openapi(listLogsRoute, handleList);
export default logRoutes;
