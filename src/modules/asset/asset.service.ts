import { nanoid } from 'nanoid';
import { Asset } from './asset.model.js';
import { s3Service } from '@/infrastructure/storage/s3.service.js';
import { AppError } from '@/utils/appError.js';
import { paginate, paginationMeta } from '@/utils/pagination.js';
import { ALLOWED_MIME_SET, MAX_FILE_SIZE } from './asset.types.js';

// ── upload ──────────────────────────────────────────────────────────

export async function upload(
  workspaceId: string,
  userId: string,
  file: { name: string; type: string; size: number; buffer: Buffer },
) {
  // 1. Validate mime type
  if (!ALLOWED_MIME_SET.has(file.type)) {
    throw AppError.badRequest(
      'INVALID_FILE_TYPE',
      'Only image files are allowed (jpeg, png, gif, webp, svg)',
    );
  }

  // 2. Validate size
  if (file.size > MAX_FILE_SIZE) {
    throw AppError.badRequest(
      'FILE_TOO_LARGE',
      `File size exceeds the 5MB limit`,
      { maxSize: MAX_FILE_SIZE, actualSize: file.size },
    );
  }

  // 3. Generate S3 key
  const ext = file.name.split('.').pop() || 'bin';
  const s3Key = `workspaces/${workspaceId}/assets/${nanoid(16)}.${ext}`;

  // 4. Upload to S3
  const url = await s3Service.upload({
    key: s3Key,
    body: file.buffer,
    contentType: file.type,
  });

  // 5. Create asset doc
  const asset = await Asset.create({
    workspaceId,
    uploadedBy: userId,
    originalName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    url,
    s3Key,
  });

  return {
    id: asset._id,
    url: asset.url,
    originalName: asset.originalName,
    sizeBytes: asset.sizeBytes,
  };
}

// ── list ─────────────────────────────────────────────────────────────

export async function list(
  workspaceId: string,
  query: { page?: number; limit?: number },
) {
  const { skip, limit } = paginate(query);

  const [assets, total] = await Promise.all([
    Asset.find({ workspaceId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Asset.countDocuments({ workspaceId }),
  ]);

  return {
    assets,
    meta: paginationMeta(total, query),
  };
}

// ── delete ──────────────────────────────────────────────────────────

export async function remove(workspaceId: string, assetId: string) {
  const asset = await Asset.findOne({ _id: assetId, workspaceId });
  if (!asset) throw AppError.notFound('Asset');

  // Delete from S3
  await s3Service.delete(asset.s3Key);

  // Delete doc
  await asset.deleteOne();
  return { message: 'Asset deleted' };
}
