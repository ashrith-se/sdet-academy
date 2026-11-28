> **Mission:** By the end you can write a typed test-data factory with `Partial<T>` overrides. You can build safe copies. You can explain why a typed factory catches mistakes early.

## Hook: fifty tests, one new field

A team has fifty tests. Each one builds a user by hand: `{ id: 1, name: 'Mina', email: '...' }`. Then the API adds a required field, `role`. Now fifty tests need a change. A **test-data factory** fixes this. It is one function that makes the user. You change the field in one place. With types, the compiler tells you about every mistake.

**How this lesson is practised:** your code runs under Node and is also checked by the TypeScript compiler in strict mode. A type error means the exercise is not validated.

## Code you will see

| What it looks like | What it means |
|---|---|
| `interface User { id: number }` | A description of the shape of an object |
| `Partial<User>` | A `User` where every field is optional |
| `{ ...a, ...b }` | A new object with the fields of `a`, then the fields of `b` |
| `'user' \| 'admin'` | Only one of these two texts is allowed |

## Concept 1: a factory with defaults

A **factory** is a function that builds a test object for you. It has sensible default values. Here is one for a user:

```ts
export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

const defaults: User = { id: 1, name: 'Mina Test', email: 'mina@example.test', role: 'user' };

export function makeUser(): User {
  return { ...defaults };
}
```

```
makeUser()  ->  { id: 1, name: 'Mina Test', email: 'mina@example.test', role: 'user' }
```

The return type `User` is the promise. If someone adds a required field to `User`, the line `const defaults: User` shows a compiler error. You fix one place, and all fifty tests get the new field.

Notice the **copy**: `{ ...defaults }` builds a new object each time. A test that changes its user must not change the user of the next test.

> **Analogy:** A factory is a cookie cutter. Every cookie has the same shape. You can add sprinkles to one cookie without changing the cutter.

**In plain English:** a factory builds a fresh, typed test object with default values.

{{check:s03-typed-test-data-quiz:q1}}

## Concept 2: overrides with Partial

A test often needs one different value, for example an admin. Give the factory an **overrides** argument. Its type is `Partial<User>`. That means any fields of `User`, but none are required:

```ts
export function makeUser(overrides: Partial<User> = {}): User {
  return { ...defaults, ...overrides };
}
```

```
makeUser({ role: 'admin' })  ->  { id: 1, name: 'Mina Test', email: 'mina@example.test', role: 'admin' }
```

Order matters in `{ ...defaults, ...overrides }`. The later fields win. Defaults come first, so overrides replace them. If you swap the two, the overrides are ignored.

The compiler also checks your overrides. These two calls do not compile:

```ts
makeUser({ role: 'boss' });
// Type '"boss"' is not assignable to type '"user" | "admin" | undefined'.
makeUser({ nmae: 'typo' });
// Object literal may only specify known properties, and 'nmae' does not exist in type 'Partial<User>'.
```

With plain JavaScript, both typos would run and cause a confusing failure later.

> **Common mistake:** changing the shared `defaults` object, for example with `Object.assign(defaults, overrides)`. After one test, every later test gets the changed values.

Now fix a factory that makes exactly that mistake.

{{exercise:s03-typed-test-data-debug}}

**In plain English:** `Partial<User>` lets a test change only the fields it cares about. The compiler checks the names and values.

{{check:s03-typed-test-data-quiz:q2}}

## Concept 3: nested data and builders

Real data has objects inside objects. An order has a customer. `Partial<Order>` would force the test to give a **whole** customer, even to change one name. A better type lets the test give a partial customer:

```ts
type OrderOverrides = Partial<Omit<Order, 'customer'>> & { customer?: Partial<User> };
```

`Omit<Order, 'customer'>` is `Order` without the `customer` field. The `&` adds our own, more relaxed `customer` field. The factory then merges the customer by hand.

A **builder** is another style. It is a small class. Each step changes one field and gives back the builder, so steps can be chained:

```ts
class UserBuilder {
  private user: User = makeUser();
  withName(name: string): this { this.user = { ...this.user, name }; return this; }
  asAdmin(): this { this.user = { ...this.user, role: 'admin' }; return this; }
  build(): User { return { ...this.user }; }
}

const admin = new UserBuilder().withName('Sam Test').asAdmin().build();
// { id: 1, name: 'Sam Test', email: 'mina@example.test', role: 'admin' }
```

Both styles solve the same problem. A factory with overrides is shorter. A builder reads well when there are many options. Start with the factory.

{{exercise:s03-typed-test-data-boss}}

**In plain English:** for nested data, write a relaxed override type and merge the inner object yourself.

{{check:s03-typed-test-data-quiz:q3}}

> **Interview connection:** "How do you keep test data maintainable?" A good answer: one typed factory with defaults and a `Partial` overrides argument. Tests state only the fields that matter to them. A change to the model is fixed in one place, and the compiler points to any test that is now wrong.

## What you just unlocked

You can build typed, repeatable test data and explain why it is safer than copying objects by hand. Next you will use the same idea with API models in the Playwright stages.
