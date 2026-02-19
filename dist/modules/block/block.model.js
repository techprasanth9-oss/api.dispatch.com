import { Schema, model } from 'mongoose';
export const BLOCK_CATEGORIES = [
    'header',
    'footer',
    'hero',
    'cta',
    'content',
    'social',
    'divider',
];
const blockSchema = new Schema({
    scope: { type: String, enum: ['global', 'workspace'], required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true },
    category: {
        type: String,
        enum: BLOCK_CATEGORIES,
        required: true,
    },
    editorData: { type: Schema.Types.Mixed, required: true },
    compiledHtml: { type: String, default: null },
    variables: { type: Schema.Types.Mixed, default: [] },
    sortOrder: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'archived'], default: 'active' },
}, { timestamps: true });
blockSchema.index({ scope: 1, category: 1, status: 1 });
blockSchema.index({ workspaceId: 1, status: 1 });
export const Block = model('Block', blockSchema);
