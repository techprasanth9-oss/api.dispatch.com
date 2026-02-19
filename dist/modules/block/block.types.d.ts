import type { Types } from 'mongoose';
import type { BlockCategory } from './block.model.js';
import type { TemplateVariable } from '../../modules/template/template.types.js';
export interface IBlock {
    _id: Types.ObjectId;
    scope: 'global' | 'workspace';
    workspaceId: Types.ObjectId | null;
    createdBy: Types.ObjectId | null;
    name: string;
    slug: string;
    category: BlockCategory;
    editorData: Record<string, unknown>;
    compiledHtml: string | null;
    variables: TemplateVariable[];
    sortOrder: number;
    status: 'active' | 'archived';
    createdAt: Date;
    updatedAt: Date;
}
