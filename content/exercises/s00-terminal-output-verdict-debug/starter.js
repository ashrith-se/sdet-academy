// Symptom: warnings fail the run; an exit code of 1 with quiet stderr passes.
export function didPass(result) {
  return result.stderr === '';
}
