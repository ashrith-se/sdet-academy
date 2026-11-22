// Symptom: 192.127.0.1 is reported safe and ::1 is reported unsafe.
export function isLoopback(host) {
  return host === 'localhost' || host.includes('127');
}
