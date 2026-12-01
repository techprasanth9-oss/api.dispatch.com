import { Schema, model, type Document, type Types } from 'mongoose';

export interface ITemplateDoc extends Document {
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
  variables: Array<{ slug: string; name: string; type: string; defaultValue: string | null }>;
  status: 'draft' | 'published';
  version: number;
  exportCount: number;
  isPredefined: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const templateSchema = new Schema<ITemplateDoc>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', default: null },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true },
    description: { type: String, default: null },
    subjectLine: { type: String, default: null },
    editorData: { type: Schema.Types.Mixed, required: true },
    compiledEjs: { type: String, default: null },
    compiledMjml: { type: String, default: null },
    compiledHtml: { type: String, default: null },
    compiledText: { type: String, default: null },
    variables: { type: Schema.Types.Mixed, default: [] },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    version: { type: Number, default: 1 },
    exportCount: { type: Number, default: 0 },
    isPredefined: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

// ── Indexes ──────────────────────────────────────────────────────────
templateSchema.index({ workspaceId: 1, slug: 1 }, { unique: true });
templateSchema.index({ workspaceId: 1, status: 1, deletedAt: 1 });
templateSchema.index({ workspaceId: 1, categoryId: 1 });
templateSchema.index({ isPredefined: 1, status: 1 });
templateSchema.index({ deletedAt: 1 }, { expireAfterSeconds: 2592000 });

export const Template = model<ITemplateDoc>('Template', templateSchema);

// ── TemplateVersion ─────────────────────────────────────────────────
// Snapshot of a template's editor data + name at a point in time. Written
// on every successful `update()` call so users can browse and restore.
// Trimmed to essentials — compiledMjml/compiledEjs are re-derivable and
// would double storage otherwise.

export interface ITemplateVersionDoc extends Document {
  _id: Types.ObjectId;
  templateId: Types.ObjectId;
  workspaceId: Types.ObjectId | null;
  version: number;
  name: string;
  editorData: Record<string, unknown>;
  compiledHtml: string | null;
  variables: Array<{ slug: string; name: string; type: string; defaultValue: string | null }>;
  changeNote: string | null;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const templateVersionSchema = new Schema<ITemplateVersionDoc>(
  {
    templateId: { type: Schema.Types.ObjectId, ref: 'Template', required: true, index: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', default: null },
    version: { type: Number, required: true },
    name: { type: String, required: true },
    editorData: { type: Schema.Types.Mixed, required: true },
    compiledHtml: { type: String, default: null },
    variables: { type: Schema.Types.Mixed, default: [] },
    changeNote: { type: String, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

templateVersionSchema.index({ templateId: 1, version: -1 });

export const TemplateVersion = model<ITemplateVersionDoc>('TemplateVersion', templateVersionSchema);
