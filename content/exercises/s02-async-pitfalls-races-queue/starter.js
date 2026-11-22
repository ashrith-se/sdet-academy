// Mission: tasks take turns.
export function createQueue() {
  return {
    add(task) {
      return task(); // runs immediately: no turns yet
    },
  };
}
