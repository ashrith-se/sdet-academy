// getExtension('report.pdf') should give 'pdf'.
// getExtension('archive.tar.gz') should give 'gz'.
export function getExtension(name) {
  const parts = name.split('.'); // 'archive.tar.gz' becomes ['archive', 'tar', 'gz']
  // 👉 YOUR TURN: this picks the second piece. We want the LAST piece.
  return parts[1];
}
