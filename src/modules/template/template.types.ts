import type { Types } from 'mongoose';

export interface TemplateVariable {
  slug: string;
  name: string;
  type: string;
  defaultValue: string | null;
}

export interface ITemplate {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId | null;
  categoryId: Types.ObjectId | null;
  createdBy: Types.ObjectId;
  name: string;
  slug: string;
  description: string | null;
  subjectLine: string | null;
  editorData: Record<string, unknown>;
  compiledEjs: string | null;
  compiledMjml: string | null;
  compiledHtml: string | null;
  compiledText: string | null;
  variables: TemplateVariable[];
  status: 'draft' | 'published';
  version: number;
  exportCount: number;
  isPredefined: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CompileResult {
  compiledEjs: string;
  compiledMjml: string;
  compiledHtml: string;
  compiledText: string;
  variables: TemplateVariable[];
  stats: { htmlBytes: number; gmailClipped: boolean };
}
