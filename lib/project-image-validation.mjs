export const MAX_PROJECT_IMAGE_BYTES = 10 * 1024 * 1024;

export function getProjectImageError(file) {
  if (!file || typeof file.type !== 'string' || !file.type.startsWith('image/')) {
    return 'Please select an image file.';
  }
  if (!Number.isFinite(file.size) || file.size < 0 || file.size > MAX_PROJECT_IMAGE_BYTES) {
    return 'Project images must be 10 MB or smaller.';
  }
  return null;
}
