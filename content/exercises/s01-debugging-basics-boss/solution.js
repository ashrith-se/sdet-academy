const user = {
  id: 1,
  profile: { name: 'Mina' },
};

export function userName() {
  return user.profile.name;
}
