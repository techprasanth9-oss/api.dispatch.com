import { Schema, model, type Document, type Types } from 'mongoose';

export interface IActivityLogDoc extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId | null;
  userId: Types.ObjectId;
  action: string;
  targetId: Types.ObjectId | null;
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const activityLogSchema = new Schema<IActivityLogDoc>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', default: null },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    targetId: { type: Schema.Types.ObjectId, default: null },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

activityLogSchema.index({ workspaceId: 1, createdAt: -1 });
activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 }); // 90 days

export const ActivityLog = model<IActivityLogDoc>('ActivityLog', activityLogSchema);
