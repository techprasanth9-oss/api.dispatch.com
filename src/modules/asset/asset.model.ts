import { Schema, model, type Document, type Types } from 'mongoose';

export interface IAssetDoc extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  uploadedBy: Types.ObjectId;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  s3Key: string;
  createdAt: Date;
  updatedAt: Date;
}

const assetSchema = new Schema<IAssetDoc>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    url: { type: String, required: true },
    s3Key: { type: String, required: true },
  },
  { timestamps: true },
);

assetSchema.index({ workspaceId: 1, createdAt: -1 });

export const Asset = model<IAssetDoc>('Asset', assetSchema);
