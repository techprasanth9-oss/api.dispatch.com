import { type Role } from '../../constants/roles.js';
import type { WorkspaceWithRole } from './workspace.types.js';
export declare function createWorkspace(userId: string, name: string): Promise<import("./workspace.model.js").IWorkspaceDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function listMyWorkspaces(userId: string): Promise<WorkspaceWithRole[]>;
export declare function getWorkspace(workspaceId: string): Promise<import("mongoose").FlattenMaps<import("./workspace.model.js").IWorkspaceDocument> & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function updateWorkspace(workspaceId: string, data: {
    name?: string;
    logo?: string | null;
    brandColor?: string | null;
    brandFont?: string | null;
}): Promise<import("mongoose").FlattenMaps<import("./workspace.model.js").IWorkspaceDocument> & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function deleteWorkspace(workspaceId: string, userId: string): Promise<{
    message: string;
}>;
export declare function listMembers(workspaceId: string): Promise<(import("mongoose").FlattenMaps<import("./member.model.js").IMemberDocument> & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
})[]>;
export declare function inviteMember(workspaceId: string, email: string, role: 'admin' | 'manager', workspace: {
    maxMembers: number;
    name: string;
}, invitedByUserId: string): Promise<import("./member.model.js").IMemberDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function acceptInvite(inviteToken: string, userId: string): Promise<import("./member.model.js").IMemberDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function removeMember(workspaceId: string, targetUserId: string, actorRole: Role, actorUserId: string): Promise<{
    message: string;
}>;
export declare function changeRole(workspaceId: string, targetUserId: string, newRole: 'admin' | 'manager', currentUserId: string): Promise<import("./member.model.js").IMemberDocument & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function transferOwnership(workspaceId: string, newOwnerId: string, currentOwnerId: string): Promise<{
    message: string;
}>;
