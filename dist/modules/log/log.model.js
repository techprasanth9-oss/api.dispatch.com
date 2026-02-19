import { Schema, model } from 'mongoose';
const activityLogSchema = new Schema({
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', default: null },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    targetId: { type: Schema.Types.ObjectId, default: null },
    metadata: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true });
activityLogSchema.index({ workspaceId: 1, createdAt: -1 });
activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 }); // 90 days
export const ActivityLog = model('ActivityLog', activityLogSchema);
