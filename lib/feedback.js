import { createHash } from 'node:crypto';

export function validateFeedback(input) {
  if (!input || typeof input !== 'object' || Object.keys(input).length !== 8) return;
  const { schemaVersion, appVersion, platform, pipeline, failureClass, retryCount, durationBucket } = input;
  if (schemaVersion !== 1 || typeof appVersion !== 'string' || !/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(appVersion) ||
      !['win32', 'linux', 'darwin', 'other'].includes(platform) ||
      !['quick-build', 'quick-chat', 'feature-build', 'codex-implement', 'other'].includes(pipeline) ||
      !['timeout', 'failed', 'retried'].includes(failureClass) ||
      !Number.isInteger(retryCount) || retryCount < 0 || retryCount > 10 ||
      !['under-30s', '30-120s', 'over-120s'].includes(durationBucket)) return;
  const fields = { schemaVersion, appVersion, platform, pipeline, failureClass, retryCount, durationBucket };
  const fingerprint = createHash('sha256').update(JSON.stringify(fields)).digest('hex').slice(0, 16);
  if (input.fingerprint === fingerprint) return { ...fields, fingerprint };
}
