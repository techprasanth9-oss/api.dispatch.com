import { Schema, model, type Document, type Types } from 'mongoose';

export const BLOCK_CATEGORIES = [
  'header',
  'footer',
  'hero',
  'cta',
  'content',
  'social',
  'divider',
  'section',
] as const;

export type BlockCategory = (typeof BLOCK_CATEGORIES)[number];

export interface IBlockDoc extends Document {
  _id: Types.ObjectId;
  scope: 'global' | 'workspace';
  workspaceId: Types.ObjectId | null;
  createdBy: Types.ObjectId | null;
  name: string;
  slug: string;
  category: BlockCategory;
  editorData: Record<string, unknown>;
  compiledHtml: string | null;
  variables: Array<{ slug: string; name: string; type: string; defaultValue: string | null }>;
  sortOrder: number;
  status: 'active' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}

const blockSchema = new Schema<IBlockDoc>(
  {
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
  },
  { timestamps: true },
);

blockSchema.index({ scope: 1, category: 1, status: 1 });
blockSchema.index({ workspaceId: 1, status: 1 });

export const Block = model<IBlockDoc>('Block', blockSchema);
