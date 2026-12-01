import { Asset } from './asset.model.js';
import { AppError } from '@/utils/appError.js';
import { paginate, paginationMeta } from '@/utils/pagination.js';
import { ALLOWED_MIME_SET, MAX_FILE_SIZE } from './asset.types.js';

// ── upload ──────────────────────────────────────────────────────────
// Data-URL storage — file bytes live inside the Asset document.
// Fine for logos/small images pre-launch. Swap to S3/Cloudflare R2 when
// average asset size exceeds ~100KB.

export async function upload(
  workspaceId: string,
  userId: string,
  file: { name: string; type: string; size: number; buffer: Buffer },
) {
  if (!ALLOWED_MIME_SET.has(file.type)) {
    throw AppError.badRequest(
      'INVALID_FILE_TYPE',
      'Only image files are allowed (jpeg, png, gif, webp, svg)',
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    throw AppError.badRequest(
      'FILE_TOO_LARGE',
      `File size exceeds the 5MB limit`,
      { maxSize: MAX_FILE_SIZE, actualSize: file.size },
    );
  }

  // Encode as data URL. `url` doubles as the asset location; s3Key is left
  // empty since we're not on S3 yet.
  const dataUrl = `data:${file.type};base64,${file.buffer.toString('base64')}`;

  const asset = await Asset.create({
    workspaceId,
    uploadedBy: userId,
    originalName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    url: dataUrl,
    s3Key: '',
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
  await asset.deleteOne();
  return { message: 'Asset deleted' };
}
