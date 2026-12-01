import type { Context } from 'hono';
import * as templateService from './template.service.js';
import { success } from '@/utils/response.js';
import { MSG } from '@/constants/messages.js';
import type { AppEnv } from '@/types/context.js';
import type {
  CreateTemplateInput,
  UpdateTemplateInput,
  ExportTemplateInput,
  PreviewTemplateInput,
  RenderDocumentInput,
  ListTemplatesInput,
  TestSendTemplateInput,
  ListVersionsInput,
} from './template.schema.js';

export async function handleCreate(c: Context<AppEnv>) {
  const wsId = c.req.param('wsId');
  const userId = c.get('userId');
  const data = c.req.valid('json' as never) as CreateTemplateInput;
  const template = await templateService.create(wsId, userId, data);
  return c.json(success(template, MSG.TEMPLATE.CREATED), 201);
}

export async function handleUpdate(c: Context<AppEnv>) {
  const wsId = c.req.param('wsId');
  const tplId = c.req.param('tplId');
  const userId = c.get('userId');
  const data = c.req.valid('json' as never) as UpdateTemplateInput;
  const template = await templateService.update(wsId, tplId, userId, data);
  return c.json(success(template, MSG.TEMPLATE.UPDATED), 200);
}

export async function handleList(c: Context<AppEnv>) {
  const wsId = c.req.param('wsId');
  const filters = c.req.valid('query' as never) as ListTemplatesInput;
  const result = await templateService.list(wsId, filters);
  return c.json(success(result.templates, MSG.TEMPLATE.LIST_FETCHED, result.meta as unknown as Record<string, unknown>), 200);
}

export async function handleGetOne(c: Context<AppEnv>) {
  const wsId = c.req.param('wsId');
  const tplId = c.req.param('tplId');
  const template = await templateService.getOne(wsId, tplId);
  return c.json(success(template, MSG.TEMPLATE.FETCHED), 200);
}

export async function handleDelete(c: Context<AppEnv>) {
  const wsId = c.req.param('wsId');
  const tplId = c.req.param('tplId');
  const userId = c.get('userId');
  const result = await templateService.remove(wsId, tplId, userId);
  return c.json(success(result, MSG.TEMPLATE.DELETED), 200);
}

export async function handleExport(c: Context<AppEnv>) {
  const wsId = c.req.param('wsId');
  const tplId = c.req.param('tplId');
  const { format, variables } = c.req.valid('json' as never) as ExportTemplateInput;
  const userId = c.get('userId');
  const result = await templateService.exportTemplate(wsId, tplId, userId, format, variables);
  return c.json(success(result, MSG.TEMPLATE.EXPORTED), 200);
}

export async function handlePreview(c: Context<AppEnv>) {
  const wsId = c.req.param('wsId');
  const tplId = c.req.param('tplId');
  const { variables } = c.req.valid('json' as never) as PreviewTemplateInput;
  const result = await templateService.preview(wsId, tplId, variables);
  return c.json(success(result, MSG.TEMPLATE.PREVIEWED), 200);
}

export async function handleRender(c: Context<AppEnv>) {
  const { editorData, variables } = c.req.valid('json' as never) as RenderDocumentInput;
  const result = templateService.renderDocument(editorData as Record<string, unknown>, variables);
  return c.json(success(result, MSG.TEMPLATE.PREVIEWED), 200);
}

export async function handleDuplicate(c: Context<AppEnv>) {
  const wsId = c.req.param('wsId');
  const tplId = c.req.param('tplId');
  const userId = c.get('userId');
  const template = await templateService.duplicate(wsId, tplId, userId);
  return c.json(success(template, MSG.TEMPLATE.DUPLICATED), 201);
}

export async function handleListPredefined(c: Context<AppEnv>) {
  const category = c.req.query('category');
  const templates = await templateService.listPredefined(category);
  return c.json(success(templates, MSG.TEMPLATE.GALLERY_FETCHED), 200);
}

export async function handleCopyFromGallery(c: Context<AppEnv>) {
  const wsId = c.req.param('wsId');
  const tplId = c.req.param('tplId');
  const userId = c.get('userId');
  const template = await templateService.copyFromGallery(wsId, tplId, userId);
  return c.json(success(template, MSG.TEMPLATE.COPIED_FROM_GALLERY), 201);
}

export async function handleTestSend(c: Context<AppEnv>) {
  const wsId = c.req.param('wsId');
  const userId = c.get('userId');
  const input = c.req.valid('json' as never) as TestSendTemplateInput;
  const result = await templateService.testSend(wsId, userId, input);
  return c.json(success(result, 'Test email delivered'), 200);
}

export async function handleListVersions(c: Context<AppEnv>) {
  const wsId = c.req.param('wsId');
  const tplId = c.req.param('tplId');
  const query = c.req.valid('query' as never) as ListVersionsInput;
  const result = await templateService.listVersions(wsId, tplId, query);
  return c.json(
    success(
      result.versions,
      'Versions retrieved successfully',
      result.meta as unknown as Record<string, unknown>,
    ),
    200,
  );
}

export async function handleRestoreVersion(c: Context<AppEnv>) {
  const wsId = c.req.param('wsId');
  const tplId = c.req.param('tplId');
  const versionId = c.req.param('versionId');
  const userId = c.get('userId');
  const result = await templateService.restoreVersion(wsId, tplId, versionId, userId);
  return c.json(success(result, 'Version restored successfully'), 200);
}
