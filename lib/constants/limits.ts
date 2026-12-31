export const MAX_FILE_SIZE = 20 * 1024 * 1024;
export const MAX_FILES = 100;
export const MAX_DIMENSION = 10000;
/** 100 megapixels. Covers phone and camera photos, stops decompression bombs. */
export const MAX_PIXELS = 100_000_000;
/** Vercel rejects function payloads over 4.5MB, so larger files go through Blob. */
export const DIRECT_UPLOAD_LIMIT = 4 * 1024 * 1024;
export const BLOB_PREFIX = "temp/";
export const MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
