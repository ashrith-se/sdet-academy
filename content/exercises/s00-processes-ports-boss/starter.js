// Port 4320 is busy. Choose the SAFEST action in each case.
// Options: 'press-ctrl-c'  'stop-that-pid'  'ask-first'  'kill-all-node'
//
// mine:    PID 310 is "node server.js". YOU started it, and its terminal window is open on your screen.
// unknown: PID 4 is a process you have never heard of, and you do not know who started it.
export const decisions = {
  // 👉 YOUR TURN: change both answers
  mine: 'kill-all-node',
  unknown: 'kill-all-node',
};
