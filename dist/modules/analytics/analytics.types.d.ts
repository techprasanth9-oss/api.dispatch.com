export interface DashboardData {
    templates: {
        total: number;
        limit: number;
        draft: number;
        published: number;
        byCategory: Array<{
            categoryId: string;
            categoryName: string;
            count: number;
        }>;
    };
    exports: {
        usedThisMonth: number;
        limit: number;
        totalLifetime: number;
    };
    members: {
        total: number;
        limit: number;
        byRole: Record<string, number>;
    };
    recentActivity: Array<{
        action: string;
        userName: string;
        metadata: Record<string, unknown>;
        createdAt: Date;
    }>;
}
export interface ExportStats {
    daily: Array<{
        date: string;
        count: number;
        byFormat: Record<string, number>;
    }>;
    topTemplates: Array<{
        templateId: string;
        templateName: string;
        exportCount: number;
    }>;
}
export interface ActivityStats {
    byMember: Array<{
        userId: string;
        userName: string;
        actionCount: number;
    }>;
    byAction: Array<{
        action: string;
        count: number;
    }>;
}
