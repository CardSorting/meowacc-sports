"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadFile = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const crypto_1 = __importDefault(require("crypto"));
dotenv_1.default.config({ path: path_1.default.join(__dirname, '../.env') });
const B2_KEY_ID = process.env.B2_KEY_ID;
const B2_APP_KEY = process.env.B2_APP_KEY;
const B2_BUCKET_NAME = process.env.B2_BUCKET_NAME;
const B2_ENDPOINT = process.env.B2_ENDPOINT; // e.g., https://s3.us-west-004.backblazeb2.com
const B2_REGION = process.env.B2_REGION || 'us-west-004';
if (!B2_KEY_ID || !B2_APP_KEY || !B2_BUCKET_NAME || !B2_ENDPOINT) {
    console.warn('Backblaze B2 credentials missing. Image uploads will fail.');
}
const s3 = new client_s3_1.S3Client({
    endpoint: B2_ENDPOINT,
    region: B2_REGION,
    credentials: {
        accessKeyId: B2_KEY_ID || '',
        secretAccessKey: B2_APP_KEY || ''
    }
});
const uploadFile = async (buffer, mimeType, originalFilename) => {
    // Generate unique filename
    const ext = path_1.default.extname(originalFilename);
    const id = crypto_1.default.randomBytes(16).toString('hex');
    const filename = `${id}${ext}`;
    // Determine path (folders can be simulated with prefixes)
    const key = `uploads/${filename}`;
    try {
        const command = new client_s3_1.PutObjectCommand({
            Bucket: B2_BUCKET_NAME,
            Key: key,
            Body: buffer,
            ContentType: mimeType
        });
        await s3.send(command);
        // Construct public URL
        // If B2 bucket is public, URL is typically endpoint + / + bucket_name + / + key
        // BUT for B2 S3, it's often https://<bucket_name>.<region>.backblazeb2.com/<key> OR
        // https://<endpoint>/file/<bucket_name>/<key> (Native API)
        // With S3 endpoint: https://s3.us-west-004.backblazeb2.com/<bucket>/<key>
        // Let's assume standard S3-style path access which B2 supports.
        // Or if friendly URL is available. Use endpoint + bucket + key for safety.
        // NOTE: Ensure B2 bucket is set to "Public" so these links verify.
        let url = '';
        if (process.env.B2_PUBLIC_URL) {
            url = `${process.env.B2_PUBLIC_URL}/${key}`;
        }
        else if (B2_ENDPOINT && B2_BUCKET_NAME) {
            url = `${B2_ENDPOINT}/${B2_BUCKET_NAME}/${key}`;
        }
        return { url, filename: key };
    }
    catch (error) {
        console.error('Error uploading to B2:', error);
        throw new Error('Failed to upload file to storage');
    }
};
exports.uploadFile = uploadFile;
