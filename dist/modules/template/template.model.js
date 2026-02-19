import { Schema, model } from 'mongoose';
const templateSchema = new Schema({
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
    variables: { type: Schema.Types.Mixed, default: [] },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    version: { type: Number, default: 1 },
    exportCount: { type: Number, default: 0 },
    isPredefined: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
}, { timestamps: true });
// ── Indexes ──────────────────────────────────────────────────────────
templateSchema.index({ workspaceId: 1, slug: 1 }, { unique: true });
templateSchema.index({ workspaceId: 1, status: 1, deletedAt: 1 });
templateSchema.index({ workspaceId: 1, categoryId: 1 });
templateSchema.index({ isPredefined: 1, status: 1 });
templateSchema.index({ deletedAt: 1 }, { expireAfterSeconds: 2592000 });
export const Template = model('Template', templateSchema);
