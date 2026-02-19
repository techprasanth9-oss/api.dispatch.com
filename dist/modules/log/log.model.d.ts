import { type Document, type Types } from 'mongoose';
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
export declare const ActivityLog: import("mongoose").Model<IActivityLogDoc, {}, {}, {}, Document<unknown, {}, IActivityLogDoc, {}, {}> & IActivityLogDoc & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>;
