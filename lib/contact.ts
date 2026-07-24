export const CONTACT_REQUIRED_FIELDS = ["name", "phone", "email", "msg"] as const;

export type ContactField = (typeof CONTACT_REQUIRED_FIELDS)[number];
