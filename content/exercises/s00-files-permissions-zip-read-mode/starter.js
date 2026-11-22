// build.sh has these permissions:  - rw- r-- r--
//                                  | |   |   |
//                      file type --+ |   |   +-- others
//                                    |   +-- group
//                                    +-- owner
// 👉 YOUR TURN: can the owner RUN this file? true or false (no quotes)
export const ownerCanRun = true;
