import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface ICategoryDocument extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  name: string;
  slug: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategoryDocument>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

categorySchema.index({ workspaceId: 1, slug: 1 }, { unique: true });
categorySchema.index({ workspaceId: 1, sortOrder: 1 });

export const Category = mongoose.model<ICategoryDocument>('Category', categorySchema);
