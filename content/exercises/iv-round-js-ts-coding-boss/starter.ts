// Round task 3 (boss): a retry helper for steps that sometimes fail.
// retry(task, attempts) runs `task` and returns its answer.
// If the task throws, run it again, up to `attempts` runs in total.
// If every run fails, throw the error of the LAST run.
// If attempts is smaller than 1, throw an Error with the message 'attempts must be at least 1'.
export async function retry<T>(task: () => Promise<T>, attempts: number): Promise<T> {
  if (attempts < 1) {
    throw new Error('attempts must be at least 1');
  }
  let lastError: unknown;
  // 👉 YOUR TURN 1: repeat up to `attempts` times. Each time: wait for task(), and return its answer.
  // 👉 YOUR TURN 2: if task() throws, remember the error in lastError and go on to the next run.
  // (Write the loop here.)

  // 👉 YOUR TURN 3: all runs failed. Throw the last error.
  return undefined as T;
}
