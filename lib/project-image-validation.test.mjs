import test from 'node:test';
import assert from 'node:assert/strict';
import { getProjectImageError, MAX_PROJECT_IMAGE_BYTES } from './project-image-validation.mjs';

test('accepts supported image MIME types within the upload limit', () => {
  assert.equal(getProjectImageError({ type: 'image/png', size: 1024 }), null);
  assert.equal(getProjectImageError({ type: 'image/webp', size: MAX_PROJECT_IMAGE_BYTES }), null);
});

test('rejects missing files and non-image MIME types', () => {
  assert.equal(getProjectImageError(null), 'Please select an image file.');
  assert.equal(getProjectImageError({ type: 'application/pdf', size: 1024 }), 'Please select an image file.');
});

test('rejects negative, non-finite, and oversized image sizes', () => {
  for (const size of [-1, NaN, Infinity, MAX_PROJECT_IMAGE_BYTES + 1]) {
    assert.equal(getProjectImageError({ type: 'image/jpeg', size }), 'Project images must be 10 MB or smaller.');
  }
});
