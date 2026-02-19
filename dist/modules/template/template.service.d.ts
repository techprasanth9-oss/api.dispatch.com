import type { ITemplateDoc } from './template.model.js';
export declare function create(workspaceId: string, userId: string, data: {
    name: string;
    categoryId?: string;
    description?: string;
    subjectLine?: string;
    editorData: Record<string, unknown>;
    status?: 'draft' | 'published';
}): Promise<ITemplateDoc & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function update(workspaceId: string, templateId: string, userId: string, data: {
    name?: string;
    categoryId?: string | null;
    description?: string;
    subjectLine?: string;
    editorData?: Record<string, unknown>;
    status?: 'draft' | 'published';
}): Promise<ITemplateDoc & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function list(workspaceId: string, filters: {
    category?: string;
    status?: 'draft' | 'published';
    search?: string;
    page?: number;
    limit?: number;
}): Promise<{
    templates: (import("mongoose").FlattenMaps<ITemplateDoc> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[];
    meta: import("../../utils/pagination.js").PaginationMeta;
}>;
export declare function getOne(workspaceId: string, templateId: string): Promise<import("mongoose").FlattenMaps<ITemplateDoc> & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function remove(workspaceId: string, templateId: string, userId: string): Promise<{
    message: string;
}>;
export declare function exportTemplate(workspaceId: string, templateId: string, userId: string, format: 'ejs' | 'mjml' | 'html', variables?: Record<string, string>): Promise<{
    output: string;
    format: string;
    rendered?: string;
}>;
export declare function preview(workspaceId: string, templateId: string, variables: Record<string, string>): Promise<{
    html: string;
}>;
export declare function duplicate(workspaceId: string, templateId: string, userId: string): Promise<ITemplateDoc & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function listPredefined(categoryId?: string): Promise<(import("mongoose").FlattenMaps<ITemplateDoc> & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
})[]>;
export declare function copyFromGallery(workspaceId: string, predefinedTemplateId: string, userId: string): Promise<ITemplateDoc & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
