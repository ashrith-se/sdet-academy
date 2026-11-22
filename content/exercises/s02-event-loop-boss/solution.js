export function createEmitter() {
  const listeners = {};

  function on(event, listener) {
    (listeners[event] ??= []).push({ listener, wrapper: listener });
    return () => off(event, listener);
  }

  function once(event, listener) {
    const wrapper = (...args) => {
      off(event, listener);
      return listener(...args);
    };
    (listeners[event] ??= []).push({ listener, wrapper });
    return () => off(event, listener);
  }

  function off(event, listener) {
    const list = listeners[event];
    if (!list) return;
    const index = list.findIndex((entry) => entry.listener === listener);
    if (index !== -1) list.splice(index, 1);
  }

  function emit(event, ...args) {
    const list = listeners[event] ? [...listeners[event]] : [];
    for (const entry of list) entry.wrapper(...args);
    return list.length > 0;
  }

  function emitLater(event, ...args) {
    queueMicrotask(() => emit(event, ...args));
  }

  return { on, once, off, emit, emitLater };
}
