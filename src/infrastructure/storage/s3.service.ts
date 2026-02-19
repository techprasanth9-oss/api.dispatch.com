import { PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { s3 } from '@/config/s3.js';
import { env } from '@/config/env.js';

export class S3Service {
  async upload(params: {
    key: string;
    body: Buffer | ReadableStream;
    contentType: string;
  }): Promise<string> {
    await s3.send(
      new PutObjectCommand({
        Bucket: env.S3_BUCKET,
        Key: params.key,
        Body: params.body,
        ContentType: params.contentType,
      }),
    );

    return this.getPublicUrl(params.key);
  }

  async delete(key: string): Promise<void> {
    await s3.send(
      new DeleteObjectCommand({
        Bucket: env.S3_BUCKET,
        Key: key,
      }),
    );
  }

  getPublicUrl(key: string): string {
    return `${env.S3_ENDPOINT}/${env.S3_BUCKET}/${key}`;
  }
}

export const s3Service = new S3Service();
