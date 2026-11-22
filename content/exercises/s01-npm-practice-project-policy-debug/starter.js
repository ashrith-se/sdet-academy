// Symptom: the advice would disable security checks and escalate privileges.
export function installAdvice(errorText) {
  if (/E404/.test(errorText)) return 'download-from-random-site';
  if (/ETIMEDOUT|ENOTFOUND|ECONNREFUSED|ECONNRESET|EAI_AGAIN/.test(errorText)) return 'disable-proxy-and-retry-forever';
  if (/E403|407/.test(errorText)) return 'use-someone-elses-token';
  if (/SELF_SIGNED_CERT_IN_CHAIN|UNABLE_TO_VERIFY_LEAF_SIGNATURE|CERT_/.test(errorText)) return 'disable-tls-verification';
  if (/EACCES|EPERM/.test(errorText)) return 'run-as-administrator';
  return 'try-random-things';
}
