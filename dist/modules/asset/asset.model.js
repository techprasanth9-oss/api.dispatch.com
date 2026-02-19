import { Schema, model } from 'mongoose';
const assetSchema = new Schema({
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    url: { type: String, required: true },
    s3Key: { type: String, required: true },
}, { timestamps: true });
assetSchema.index({ workspaceId: 1, createdAt: -1 });
export const Asset = model('Asset', assetSchema);
