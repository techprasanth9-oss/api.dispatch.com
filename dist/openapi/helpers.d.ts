/**
 * Common error responses shared across all routes.
 * Spread into `responses` on any route definition.
 */
export declare const commonErrors: {
    readonly 400: {
        readonly description: "Bad request — validation error or invalid input";
        readonly content: {
            readonly 'application/json': {
                readonly schema: import("zod").ZodObject<{
                    success: import("zod").ZodLiteral<false>;
                    error: import("zod").ZodObject<{
                        code: import("zod").ZodString;
                        message: import("zod").ZodString;
                        details: import("zod").ZodOptional<import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodUnknown>>;
                    }, "strip", import("zod").ZodTypeAny, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }>;
                }, "strip", import("zod").ZodTypeAny, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }>;
            };
        };
    };
    readonly 401: {
        readonly description: "Unauthorized — missing or invalid token";
        readonly content: {
            readonly 'application/json': {
                readonly schema: import("zod").ZodObject<{
                    success: import("zod").ZodLiteral<false>;
                    error: import("zod").ZodObject<{
                        code: import("zod").ZodString;
                        message: import("zod").ZodString;
                        details: import("zod").ZodOptional<import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodUnknown>>;
                    }, "strip", import("zod").ZodTypeAny, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }>;
                }, "strip", import("zod").ZodTypeAny, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }>;
            };
        };
    };
    readonly 403: {
        readonly description: "Forbidden — insufficient permissions";
        readonly content: {
            readonly 'application/json': {
                readonly schema: import("zod").ZodObject<{
                    success: import("zod").ZodLiteral<false>;
                    error: import("zod").ZodObject<{
                        code: import("zod").ZodString;
                        message: import("zod").ZodString;
                        details: import("zod").ZodOptional<import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodUnknown>>;
                    }, "strip", import("zod").ZodTypeAny, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }>;
                }, "strip", import("zod").ZodTypeAny, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }>;
            };
        };
    };
    readonly 404: {
        readonly description: "Not found";
        readonly content: {
            readonly 'application/json': {
                readonly schema: import("zod").ZodObject<{
                    success: import("zod").ZodLiteral<false>;
                    error: import("zod").ZodObject<{
                        code: import("zod").ZodString;
                        message: import("zod").ZodString;
                        details: import("zod").ZodOptional<import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodUnknown>>;
                    }, "strip", import("zod").ZodTypeAny, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }>;
                }, "strip", import("zod").ZodTypeAny, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }>;
            };
        };
    };
    readonly 422: {
        readonly description: "Unprocessable entity — validation failed";
        readonly content: {
            readonly 'application/json': {
                readonly schema: import("zod").ZodObject<{
                    success: import("zod").ZodLiteral<false>;
                    error: import("zod").ZodObject<{
                        code: import("zod").ZodString;
                        message: import("zod").ZodString;
                        details: import("zod").ZodOptional<import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodUnknown>>;
                    }, "strip", import("zod").ZodTypeAny, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }>;
                }, "strip", import("zod").ZodTypeAny, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }>;
            };
        };
    };
    readonly 429: {
        readonly description: "Too many requests — rate limit exceeded";
        readonly content: {
            readonly 'application/json': {
                readonly schema: import("zod").ZodObject<{
                    success: import("zod").ZodLiteral<false>;
                    error: import("zod").ZodObject<{
                        code: import("zod").ZodString;
                        message: import("zod").ZodString;
                        details: import("zod").ZodOptional<import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodUnknown>>;
                    }, "strip", import("zod").ZodTypeAny, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }>;
                }, "strip", import("zod").ZodTypeAny, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }>;
            };
        };
    };
    readonly 500: {
        readonly description: "Internal server error";
        readonly content: {
            readonly 'application/json': {
                readonly schema: import("zod").ZodObject<{
                    success: import("zod").ZodLiteral<false>;
                    error: import("zod").ZodObject<{
                        code: import("zod").ZodString;
                        message: import("zod").ZodString;
                        details: import("zod").ZodOptional<import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodUnknown>>;
                    }, "strip", import("zod").ZodTypeAny, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }>;
                }, "strip", import("zod").ZodTypeAny, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }>;
            };
        };
    };
};
/** Errors for public (unauthenticated) routes — no 401/403 */
export declare const publicErrors: {
    readonly 400: {
        readonly description: "Bad request — validation error or invalid input";
        readonly content: {
            readonly 'application/json': {
                readonly schema: import("zod").ZodObject<{
                    success: import("zod").ZodLiteral<false>;
                    error: import("zod").ZodObject<{
                        code: import("zod").ZodString;
                        message: import("zod").ZodString;
                        details: import("zod").ZodOptional<import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodUnknown>>;
                    }, "strip", import("zod").ZodTypeAny, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }>;
                }, "strip", import("zod").ZodTypeAny, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }>;
            };
        };
    };
    readonly 422: {
        readonly description: "Unprocessable entity — validation failed";
        readonly content: {
            readonly 'application/json': {
                readonly schema: import("zod").ZodObject<{
                    success: import("zod").ZodLiteral<false>;
                    error: import("zod").ZodObject<{
                        code: import("zod").ZodString;
                        message: import("zod").ZodString;
                        details: import("zod").ZodOptional<import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodUnknown>>;
                    }, "strip", import("zod").ZodTypeAny, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }>;
                }, "strip", import("zod").ZodTypeAny, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }>;
            };
        };
    };
    readonly 429: {
        readonly description: "Too many requests — rate limit exceeded";
        readonly content: {
            readonly 'application/json': {
                readonly schema: import("zod").ZodObject<{
                    success: import("zod").ZodLiteral<false>;
                    error: import("zod").ZodObject<{
                        code: import("zod").ZodString;
                        message: import("zod").ZodString;
                        details: import("zod").ZodOptional<import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodUnknown>>;
                    }, "strip", import("zod").ZodTypeAny, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }>;
                }, "strip", import("zod").ZodTypeAny, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }>;
            };
        };
    };
    readonly 500: {
        readonly description: "Internal server error";
        readonly content: {
            readonly 'application/json': {
                readonly schema: import("zod").ZodObject<{
                    success: import("zod").ZodLiteral<false>;
                    error: import("zod").ZodObject<{
                        code: import("zod").ZodString;
                        message: import("zod").ZodString;
                        details: import("zod").ZodOptional<import("zod").ZodRecord<import("zod").ZodString, import("zod").ZodUnknown>>;
                    }, "strip", import("zod").ZodTypeAny, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }, {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    }>;
                }, "strip", import("zod").ZodTypeAny, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }, {
                    error: {
                        code: string;
                        message: string;
                        details?: Record<string, unknown> | undefined;
                    };
                    success: false;
                }>;
            };
        };
    };
};
