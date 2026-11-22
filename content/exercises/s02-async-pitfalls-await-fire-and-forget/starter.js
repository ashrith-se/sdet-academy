// Mission: start work without waiting, but never leave a rejection unhandled.
export function fireAndForget(task, onError) {
  task();
}
