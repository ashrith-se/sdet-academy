const user = {
  id: 1,
  // 👉 YOUR TURN: the function below reads user.profile.name. Fix the key here.
  profil: { name: 'Mina' },
};

export function userName() {
  return user.profile.name;
}
