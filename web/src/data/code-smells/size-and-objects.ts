import type { CatalogEntry } from '../../types/catalog-entry';

const BLOATERS = 'Bloaters';
const ABUSERS = 'Object-orientation abusers';

/** Code that has grown too large, and object features used in the wrong place. */
export const sizeAndObjectSmells: CatalogEntry[] = [
  {
    slug: 'long-method',
    name: 'Long Method',
    group: BLOATERS,
    summary: 'A method does so much that you have to scroll, or read comments, to follow it.',
    signs: [
      'Comments divide the method into parts.',
      'You cannot describe it without saying "and".',
    ],
    problem: 'Adding a line is easier than adding a method, so methods grow. Every reader then has to understand all of it to change any of it.',
    solution: 'Move each part into a method named after what it achieves. The original then reads like a summary.',
    leaveWhen: 'The method is long but flat, such as a list of settings, and splitting it would only scatter it.',
    steps: [
      'Find a block that a comment already describes.',
      'Extract it and turn the comment into the method name.',
      'If too many local variables get in the way, group them into an object.',
    ],
    pitfalls: ['Extracting parts named step1 and step2, which explain nothing.'],
    before: `function invoice(prices: number[], country: string): string {
  // add up
  let total = 0;
  for (const price of prices) total += price;
  // add tax
  total += total * (country === 'DE' ? 0.19 : 0.2);
  return \`Total: \${total.toFixed(2)}\`;
}`,
    after: `function invoice(prices: number[], country: string): string {
  return \`Total: \${withTax(sum(prices), country).toFixed(2)}\`;
}

function sum(prices: number[]): number {
  return prices.reduce((total, price) => total + price, 0);
}

function withTax(amount: number, country: string): number {
  return amount + amount * (country === 'DE' ? 0.19 : 0.2);
}`,
    related: ['refactoring/extract-method', 'refactoring/replace-temp-with-query', 'refactoring/decompose-conditional', 'patterns/template-method'],
  },
  {
    slug: 'large-class',
    name: 'Large Class',
    group: BLOATERS,
    summary: 'One class has collected several jobs.',
    signs: [
      'Some fields are used by only half of the methods.',
      'Its name is vague, such as Manager or Utils.',
    ],
    problem: 'Unrelated features share one file and its fields. A change to one of them can break the others, and tests need a lot of setup.',
    solution: 'Move each group of fields and methods that belong together into its own class.',
    leaveWhen: 'The class is long but has one purpose and all of its methods use the same fields.',
    steps: [
      'Mark which methods use which fields, and look for clusters.',
      'Extract one cluster into a class with a specific name.',
      'Let callers use the new class directly.',
    ],
    pitfalls: ['Splitting by size instead of by purpose, so the parts still depend on each other.'],
    before: `class User {
  name = 'Ada';
  street = '1 Main St';
  city = 'London';
  greeting(): string { return \`Hello \${this.name}\`; }
  label(): string { return \`\${this.street}, \${this.city}\`; }
}`,
    after: `class Address {
  street = '1 Main St';
  city = 'London';
  label(): string { return \`\${this.street}, \${this.city}\`; }
}

class User {
  name = 'Ada';
  address = new Address();
  greeting(): string { return \`Hello \${this.name}\`; }
}`,
    related: ['refactoring/extract-class', 'refactoring/extract-interface', 'patterns/facade'],
  },
  {
    slug: 'primitive-obsession',
    name: 'Primitive Obsession',
    group: BLOATERS,
    summary: 'Strings and numbers stand in for concepts such as money or an email address.',
    signs: [
      'The same format check appears in several places.',
      'Names carry the unit, such as priceInCents.',
    ],
    problem: 'A string accepts anything. The rules for a valid value are repeated, forgotten, or different in each place.',
    solution: 'Create a small type that checks the rule once and offers the operations the concept needs.',
    leaveWhen: 'The value has no rules and no behaviour, such as a free-text note.',
    steps: [
      'Pick the value with the most repeated checks.',
      'Create a type that cannot hold an invalid value.',
      'Move the helper functions for that value into the type.',
    ],
    pitfalls: ['Wrapping every single value, so that simple code fills up with conversions.'],
    before: `function send(email: string): string {
  if (!email.includes('@')) throw new Error('Invalid email');
  return \`Sent to \${email.toLowerCase()}\`;
}`,
    after: `class Email {
  readonly value: string;
  constructor(text: string) {
    if (!text.includes('@')) throw new Error('Invalid email');
    this.value = text.toLowerCase();
  }
}

function send(email: Email): string {
  return \`Sent to \${email.value}\`;
}`,
    related: ['refactoring/replace-value-with-object', 'refactoring/replace-type-code', 'refactoring/introduce-parameter-object'],
  },
  {
    slug: 'long-parameter-list',
    name: 'Long Parameter List',
    group: BLOATERS,
    summary: 'A function needs four or more arguments, and callers have to look up their order.',
    signs: [
      'Calls contain several true or null arguments in a row.',
      'Two arguments of the same type get swapped by mistake.',
    ],
    problem: 'Each new need added another parameter. Calls are hard to read, and the compiler cannot notice two swapped strings.',
    solution: 'Pass one object with named fields, or pass the object the values came from.',
    leaveWhen: 'The arguments are few, unrelated, and obvious from the name of the function.',
    steps: [
      'Look for arguments that always come from the same object, and pass that object.',
      'Group the rest into a parameter object with named fields.',
      'Split the function if a boolean argument chooses between two behaviours.',
    ],
    pitfalls: ['Hiding unrelated values in one "options" object that keeps growing.'],
    before: `function book(name: string, from: string, to: string, meal: boolean): string {
  return \`\${name}: \${from} to \${to}\${meal ? ' with meal' : ''}\`;
}

book('Ada', 'Rome', 'Oslo', true);`,
    after: `interface Booking { name: string; from: string; to: string; meal: boolean }

function book({ name, from, to, meal }: Booking): string {
  return \`\${name}: \${from} to \${to}\${meal ? ' with meal' : ''}\`;
}

book({ name: 'Ada', from: 'Rome', to: 'Oslo', meal: true });`,
    related: ['refactoring/introduce-parameter-object', 'refactoring/preserve-whole-object', 'patterns/builder'],
  },
  {
    slug: 'data-clumps',
    name: 'Data Clumps',
    group: BLOATERS,
    summary: 'The same few values always appear together, but nothing says they belong together.',
    signs: [
      'Several functions take the same three parameters.',
      'Removing one of the values would make the others meaningless.',
    ],
    problem: 'The connection between the values exists only in the heads of the developers. Every function has to pass and check them again.',
    solution: 'Give the group a name and a type of its own.',
    leaveWhen: 'The values appear together by coincidence and change for different reasons.',
    steps: [
      'Create a type with the values that travel together.',
      'Replace the separate parameters and fields, one function at a time.',
      'Move calculations on those values into the new type.',
    ],
    pitfalls: ['Stopping after the grouping, although behaviour could move as well.'],
    before: `function isInside(day: number, start: number, end: number): boolean {
  return day >= start && day <= end;
}

function length(start: number, end: number): number {
  return end - start + 1;
}`,
    after: `class DateRange {
  readonly start: number;
  readonly end: number;
  constructor(start: number, end: number) {
    this.start = start;
    this.end = end;
  }
  includes(day: number): boolean { return day >= this.start && day <= this.end; }
  get length(): number { return this.end - this.start + 1; }
}`,
    related: ['refactoring/introduce-parameter-object', 'refactoring/extract-class', 'refactoring/preserve-whole-object'],
  },
  {
    slug: 'switch-statements',
    name: 'Repeated Switches',
    group: ABUSERS,
    summary: 'The same choice between types is made again in several places.',
    signs: [
      'A new type means searching for every switch on that type.',
      'Several switch statements list the same cases.',
    ],
    problem: 'Knowledge about one type is spread over all the switches. Forgetting one of them is a bug that nothing points out.',
    solution: 'Put the behaviour of each case into its own object, and choose the object once.',
    leaveWhen: 'There is only one switch and it is simple, or the compiler checks that every case is covered.',
    steps: [
      'Find all the switches on the same value.',
      'Create a common interface with one method per switch.',
      'Move each case into the class for that type.',
      'Keep a single place that creates the right object.',
    ],
    pitfalls: ['Replacing a two-line switch with five classes.'],
    before: `type Shape = { kind: 'circle' | 'square'; size: number };

function area({ kind, size }: Shape): number {
  switch (kind) {
    case 'circle': return Math.PI * size ** 2;
    case 'square': return size ** 2;
  }
}`,
    after: `interface Shape { area(): number }

class Circle implements Shape {
  private radius: number;
  constructor(radius: number) { this.radius = radius; }
  area(): number { return Math.PI * this.radius ** 2; }
}

class Square implements Shape {
  private side: number;
  constructor(side: number) { this.side = side; }
  area(): number { return this.side ** 2; }
}`,
    related: ['refactoring/replace-conditional-with-polymorphism', 'refactoring/replace-type-code', 'patterns/strategy', 'patterns/state'],
  },
  {
    slug: 'temporary-field',
    name: 'Temporary Field',
    group: ABUSERS,
    summary: 'A field only has a value while one particular method runs.',
    signs: [
      'A field is null most of the time.',
      'Methods must be called in a certain order to work.',
    ],
    problem: 'Readers expect the fields of an object to be valid at any time. Here they must know which method has run before.',
    solution: 'Pass the values as parameters, or move the calculation and its data into a separate object.',
    leaveWhen: 'The field is a cache that is filled on first use and is safe to read at any time.',
    steps: [
      'Find the methods that read and write the field.',
      'Pass the value as a parameter if only a few methods use it.',
      'Otherwise move those methods and the field into their own class.',
    ],
    pitfalls: ['Adding null checks everywhere instead of removing the field.'],
    before: `class Report {
  private total: number | null = null;
  build(values: number[]): string {
    this.total = values.reduce((sum, value) => sum + value, 0);
    return this.footer();
  }
  private footer(): string { return \`Total \${this.total}\`; }
}`,
    after: `class Report {
  build(values: number[]): string {
    return this.footer(values.reduce((sum, value) => sum + value, 0));
  }
  private footer(total: number): string { return \`Total \${total}\`; }
}`,
    related: ['refactoring/extract-class', 'refactoring/introduce-null-object'],
  },
  {
    slug: 'refused-bequest',
    name: 'Refused Bequest',
    group: ABUSERS,
    summary: 'A subclass does not want much of what it inherits.',
    signs: [
      'An override throws "not supported".',
      'The subclass is not really a kind of its parent.',
    ],
    problem: 'Inheritance was used to reuse code. Callers that expect the parent get surprises when they receive the subclass.',
    solution: 'Hold the other object in a field and use only what you need, or move the unwanted parts down to where they fit.',
    leaveWhen: 'The subclass merely ignores something harmless and still works wherever the parent does.',
    steps: [
      'Ask whether the subclass works everywhere the parent does.',
      'If not, replace the inheritance with a field.',
      'If it does, push the unwanted methods down to the siblings that use them.',
    ],
    pitfalls: ['Leaving the exception in place and documenting it.'],
    before: `class Queue extends Array<number> {
  add(value: number): void { this.push(value); }
  next(): number | undefined { return this.shift(); }
  // callers can still call sort() and break the order
}`,
    after: `class Queue {
  private items: number[] = [];
  add(value: number): void { this.items.push(value); }
  next(): number | undefined { return this.items.shift(); }
}`,
    related: ['refactoring/replace-inheritance-with-delegation', 'refactoring/push-down-method', 'patterns/adapter'],
  },
  {
    slug: 'alternative-interfaces',
    name: 'Alternative Classes with Different Interfaces',
    group: ABUSERS,
    summary: 'Two classes do the same job, but their methods have different names.',
    signs: [
      'Callers check which of the two they have.',
      'A developer wrote the second one without knowing the first.',
    ],
    problem: 'The classes cannot replace each other, so callers need a branch for each, and fixes are made twice.',
    solution: 'Give both the same interface, then merge them or share their common code.',
    leaveWhen: 'One of them belongs to a library that you cannot change. Wrap it instead.',
    steps: [
      'Rename the methods so that equal behaviour has an equal name.',
      'Move code until both can satisfy one interface.',
      'Remove one class if nothing distinguishes them any more.',
    ],
    pitfalls: ['Forcing a shared interface on classes that only look similar.'],
    before: `class MailSender { sendMail(text: string): string { return \`mail: \${text}\`; } }
class SmsSender { transmit(text: string): string { return \`sms: \${text}\`; } }

function notify(sender: MailSender | SmsSender, text: string): string {
  return sender instanceof MailSender ? sender.sendMail(text) : sender.transmit(text);
}`,
    after: `interface Sender { send(text: string): string }
class MailSender implements Sender { send(text: string): string { return \`mail: \${text}\`; } }
class SmsSender implements Sender { send(text: string): string { return \`sms: \${text}\`; } }

function notify(sender: Sender, text: string): string {
  return sender.send(text);
}`,
    related: ['refactoring/rename-method', 'refactoring/extract-interface', 'patterns/adapter'],
  },
];
