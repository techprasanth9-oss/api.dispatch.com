import mongoose, { Schema } from 'mongoose';
const memberSchema = new Schema({
    workspaceId: {
        type: Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true,
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    role: {
        type: String,
        enum: ['owner', 'admin', 'manager'],
        required: true,
    },
    status: {
        type: String,
        enum: ['active', 'invited'],
        default: 'invited',
    },
    inviteToken: {
        type: String,
    },
    joinedAt: {
        type: Date,
        default: null,
    },
}, { timestamps: true });
memberSchema.index({ workspaceId: 1, userId: 1 }, { unique: true });
memberSchema.index({ userId: 1, status: 1 });
memberSchema.index({ inviteToken: 1 }, { unique: true, sparse: true });
export const WorkspaceMember = mongoose.model('WorkspaceMember', memberSchema);
