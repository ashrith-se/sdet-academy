const data = JSON.parse('{"user": {"name": "Mina", "emails": ["a@example.test", "b@example.test"]}}');

// data.user.emails is a list. Counting in a list starts at 0.
// 👉 YOUR TURN: pick the SECOND e-mail
export const secondEmail = data.user.emails[0];
