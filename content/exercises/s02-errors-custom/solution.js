export class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

export function validateUser({ email, age }) {
  if (typeof email !== 'string' || !email.includes('@')) {
    throw new ValidationError(`Invalid email: ${JSON.stringify(email)}`, 'email');
  }
  if (!Number.isInteger(age) || age < 0 || age > 150) {
    throw new ValidationError(`Invalid age: ${JSON.stringify(age)}`, 'age');
  }
  return true;
}
