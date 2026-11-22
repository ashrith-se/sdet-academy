const data = JSON.parse('{"user": {"name": "Mina", "emails": ["a@example.test", "b@example.test"]}}');

export const secondEmail = data.user.emails[1];
