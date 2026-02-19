/**
 * Centralized success message constants.
 *
 * Naming convention: MSG.DOMAIN.ACTION
 * Every controller success response includes one of these messages.
 */
export declare const MSG: {
    readonly AUTH: {
        readonly OTP_SENT: "OTP sent successfully to your email";
        readonly OTP_VERIFIED: "OTP verified successfully";
        readonly REGISTERED: "Account registered successfully";
        readonly TOKENS_REFRESHED: "Tokens refreshed successfully";
        readonly LOGGED_OUT: "Logged out successfully";
        readonly PROFILE_FETCHED: "Profile retrieved successfully";
        readonly PROFILE_UPDATED: "Profile updated successfully";
    };
    readonly WORKSPACE: {
        readonly CREATED: "Workspace created successfully";
        readonly LIST_FETCHED: "Workspaces retrieved successfully";
        readonly FETCHED: "Workspace details retrieved successfully";
        readonly UPDATED: "Workspace updated successfully";
        readonly DELETED: "Workspace deleted successfully";
        readonly MEMBERS_FETCHED: "Members retrieved successfully";
        readonly MEMBER_INVITED: "Member invited successfully";
        readonly INVITE_ACCEPTED: "Invite accepted successfully";
        readonly MEMBER_REMOVED: "Member removed successfully";
        readonly ROLE_CHANGED: "Member role updated successfully";
        readonly OWNERSHIP_TRANSFERRED: "Ownership transferred successfully";
    };
    readonly TEMPLATE: {
        readonly CREATED: "Template created successfully";
        readonly UPDATED: "Template updated successfully";
        readonly LIST_FETCHED: "Templates retrieved successfully";
        readonly FETCHED: "Template retrieved successfully";
        readonly DELETED: "Template deleted successfully";
        readonly EXPORTED: "Template exported successfully";
        readonly PREVIEWED: "Template preview generated successfully";
        readonly DUPLICATED: "Template duplicated successfully";
        readonly GALLERY_FETCHED: "Gallery templates retrieved successfully";
        readonly COPIED_FROM_GALLERY: "Template copied from gallery successfully";
    };
    readonly CATEGORY: {
        readonly LIST_FETCHED: "Categories retrieved successfully";
        readonly CREATED: "Category created successfully";
        readonly UPDATED: "Category updated successfully";
        readonly DELETED: "Category deleted successfully";
        readonly REORDERED: "Categories reordered successfully";
    };
    readonly BLOCK: {
        readonly GLOBAL_FETCHED: "Global blocks retrieved successfully";
        readonly WORKSPACE_FETCHED: "Workspace blocks retrieved successfully";
        readonly CREATED: "Block created successfully";
        readonly UPDATED: "Block updated successfully";
        readonly DELETED: "Block deleted successfully";
    };
    readonly ASSET: {
        readonly UPLOADED: "Asset uploaded successfully";
        readonly LIST_FETCHED: "Assets retrieved successfully";
        readonly DELETED: "Asset deleted successfully";
    };
    readonly LOG: {
        readonly LIST_FETCHED: "Activity logs retrieved successfully";
    };
    readonly ANALYTICS: {
        readonly DASHBOARD_FETCHED: "Dashboard data retrieved successfully";
        readonly EXPORT_STATS_FETCHED: "Export statistics retrieved successfully";
        readonly ACTIVITY_STATS_FETCHED: "Activity statistics retrieved successfully";
    };
    readonly BILLING: {
        readonly PLANS_FETCHED: "Plans retrieved successfully";
        readonly SUBSCRIPTION_FETCHED: "Subscription details retrieved successfully";
        readonly CHECKOUT_CREATED: "Checkout session created successfully";
        readonly PAYMENT_VERIFIED: "Payment verified successfully";
        readonly SUBSCRIPTION_CANCELLED: "Subscription cancelled successfully";
        readonly PAYMENTS_FETCHED: "Payment history retrieved successfully";
        readonly WEBHOOK_PROCESSED: "Webhook processed successfully";
    };
    readonly ADMIN: {
        readonly LOGGED_IN: "Admin logged in successfully";
        readonly TOKENS_REFRESHED: "Admin tokens refreshed successfully";
        readonly PROFILE_FETCHED: "Admin profile retrieved successfully";
        readonly TEMPLATES_FETCHED: "Predefined templates retrieved successfully";
        readonly TEMPLATE_CREATED: "Predefined template created successfully";
        readonly TEMPLATE_UPDATED: "Predefined template updated successfully";
        readonly TEMPLATE_DELETED: "Predefined template deleted successfully";
        readonly BLOCKS_FETCHED: "Predefined blocks retrieved successfully";
        readonly BLOCK_CREATED: "Predefined block created successfully";
        readonly BLOCK_UPDATED: "Predefined block updated successfully";
        readonly BLOCK_DELETED: "Predefined block deleted successfully";
        readonly WORKSPACES_FETCHED: "Workspaces retrieved successfully";
        readonly WORKSPACE_FETCHED: "Workspace details retrieved successfully";
        readonly WORKSPACE_SUSPENDED: "Workspace suspended successfully";
        readonly WORKSPACE_UNSUSPENDED: "Workspace unsuspended successfully";
        readonly WORKSPACE_DELETED: "Workspace permanently deleted";
        readonly OVERVIEW_FETCHED: "Platform overview retrieved successfully";
        readonly REVENUE_FETCHED: "Revenue data retrieved successfully";
        readonly USAGE_FETCHED: "Usage data retrieved successfully";
    };
};
