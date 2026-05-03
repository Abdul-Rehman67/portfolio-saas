/** Subscription / billing tier. */
export type Plan = "free" | "pro" | "team";

/** Site product line from the SiteForge spec. */
export type SiteType = "portfolio" | "company";

/** High-level publish lifecycle for a site. */
export type DeployStatus = "draft" | "building" | "live" | "error";
