import { Template } from '@/modules/template/template.model.js';
import { compileTemplate } from '@/modules/template/renderer/index.js';
import logger from '@/utils/logger.js';

export async function handleCompileTemplate(payload: Record<string, unknown>): Promise<void> {
  const { templateId } = payload as { templateId: string };

  const template = await Template.findById(templateId);
  if (!template) {
    logger.warn({ templateId }, 'Template not found for async compile, skipping');
    return;
  }

  const compiled = compileTemplate(template.editorData);

  await Template.findByIdAndUpdate(templateId, {
    compiledEjs: compiled.compiledEjs,
    compiledMjml: compiled.compiledMjml,
    compiledHtml: compiled.compiledHtml,
    variables: compiled.variables,
  });

  logger.info({ templateId }, 'Template compiled async');
}
