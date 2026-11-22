export function fireAndForget(task, onError) {
  try {
    Promise.resolve(task()).catch(onError);
  } catch (error) {
    onError(error);
  }
}
