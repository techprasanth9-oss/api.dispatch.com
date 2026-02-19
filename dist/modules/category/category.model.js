import mongoose, { Schema } from 'mongoose';
const categorySchema = new Schema({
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
}, { timestamps: true });
categorySchema.index({ workspaceId: 1, slug: 1 }, { unique: true });
categorySchema.index({ workspaceId: 1, sortOrder: 1 });
export const Category = mongoose.model('Category', categorySchema);
