export declare const PLANS: {
    readonly free: {
        readonly name: "Free";
        readonly price: {
            readonly monthly: 0;
            readonly yearly: 0;
            readonly currency: "INR";
        };
        readonly limits: {
            readonly maxTemplates: 10;
            readonly maxMembers: 2;
            readonly maxExportsMo: 50;
        };
    };
    readonly pro: {
        readonly name: "Pro";
        readonly price: {
            readonly monthly: 99900;
            readonly yearly: 999900;
            readonly currency: "INR";
        };
        readonly limits: {
            readonly maxTemplates: 100;
            readonly maxMembers: 5;
            readonly maxExportsMo: 500;
        };
    };
    readonly business: {
        readonly name: "Business";
        readonly price: {
            readonly monthly: 299900;
            readonly yearly: 2999900;
            readonly currency: "INR";
        };
        readonly limits: {
            readonly maxTemplates: -1;
            readonly maxMembers: 15;
            readonly maxExportsMo: -1;
        };
    };
};
export type PlanSlug = keyof typeof PLANS;
