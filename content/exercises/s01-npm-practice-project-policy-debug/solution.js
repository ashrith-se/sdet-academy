export function installAdvice(errorText) {
  if (/E404/.test(errorText)) return 'check-name-and-version';
  if (/ETIMEDOUT|ENOTFOUND|ECONNREFUSED|ECONNRESET|EAI_AGAIN/.test(errorText)) return 'check-network-and-approved-proxy';
  if (/E403|407/.test(errorText)) return 'request-access';
  if (/SELF_SIGNED_CERT_IN_CHAIN|UNABLE_TO_VERIFY_LEAF_SIGNATURE|CERT_/.test(errorText)) return 'ask-it-for-certificate-setup';
  if (/EACCES|EPERM/.test(errorText)) return 'install-locally-without-elevation';
  return 'read-full-error-and-ask-team';
}
