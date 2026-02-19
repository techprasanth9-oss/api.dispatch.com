const ALLOWED_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
];
export const ALLOWED_MIME_SET = new Set(ALLOWED_MIME_TYPES);
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
