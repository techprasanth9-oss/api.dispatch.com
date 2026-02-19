export declare class S3Service {
    upload(params: {
        key: string;
        body: Buffer | ReadableStream;
        contentType: string;
    }): Promise<string>;
    delete(key: string): Promise<void>;
    getPublicUrl(key: string): string;
}
export declare const s3Service: S3Service;
