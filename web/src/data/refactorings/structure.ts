import type { CatalogEntry } from '../../types/catalog-entry';

const METHODS = 'Composing methods';
const MOVING = 'Moving features between objects';
const DATA = 'Organising data';

export const structureRefactorings: CatalogEntry[] = [
  {
    slug: 'extract-method',
    name: 'Extract Method',
    group: METHODS,
    summary: 'Turn a group of lines into a method whose name says what they do.',
    signs: ['Lines need a comment to be understood.', 'The same lines appear twice.'],
    problem: 'A long method mixes what happens with how it happens.',
    solution: 'Move the lines into their own method and call it by name.',
    leaveWhen: 'The new name would only repeat what the line already says.',
    steps: [
      'Create a method named after the purpose of the lines.',
      'Copy the lines and pass in the local variables they read.',
      'Return the value they change, if there is one.',
      'Replace the original lines with a call, then run the tests.',
    ],
    pitfalls: ['Extracting lines that change several variables. Split those changes first.'],
    before: `function report(names: string[]): string {
  let list = '';
  for (const name of names) list += \`- \${name}\\n\`;
  return \`Members\\n\${list}\`;
}`,
    after: `function report(names: string[]): string {
  return \`Members\\n\${bulletList(names)}\`;
}

function bulletList(items: string[]): string {
  return items.map((item) => \`- \${item}\\n\`).join('');
}`,
    related: ['refactoring/inline-method', 'refactoring/extract-variable'],
  },
  {
    slug: 'inline-method',
    name: 'Inline Method',
    group: METHODS,
    summary: 'Replace calls to a method with its body when the body is just as clear.',
    signs: ['The body says the same as the name.', 'You jump between tiny methods to follow a thought.'],
    problem: 'An extra method makes readers jump without explaining anything.',
    solution: 'Put the body where the call was and delete the method.',
    leaveWhen: 'Subclasses override the method, or the name explains a rule.',
    steps: [
      'Check that no subclass overrides the method.',
      'Replace each call with the body.',
      'Delete the method and run the tests.',
    ],
    pitfalls: ['Inlining a method with side effects into an expression that runs more than once.'],
    before: `class Driver {
  private late = 6;
  rating(): number { return this.moreThanFiveLate() ? 2 : 1; }
  private moreThanFiveLate(): boolean { return this.late > 5; }
}`,
    after: `class Driver {
  private late = 6;
  rating(): number { return this.late > 5 ? 2 : 1; }
}`,
    related: ['refactoring/extract-method', 'refactoring/inline-class'],
  },
  {
    slug: 'extract-variable',
    name: 'Extract Variable',
    group: METHODS,
    summary: 'Give part of a complicated expression a name.',
    signs: ['A condition needs a second reading.', 'You want to see an intermediate value in the debugger.'],
    problem: 'A long expression makes the reader work out what each part means.',
    solution: 'Store each part in a constant with a name that explains it.',
    leaveWhen: 'Other methods need the same value. Extract a method then.',
    steps: [
      'Check that the part has no side effects.',
      'Assign it to a constant.',
      'Replace the part with the constant.',
    ],
    pitfalls: ['Calculating something early that used to be skipped, such as a value behind &&.'],
    before: `function canShip(weight: number, country: string, stock: number): boolean {
  return weight < 30 && ['DE', 'FR'].includes(country) && stock > 0;
}`,
    after: `function canShip(weight: number, country: string, stock: number): boolean {
  const isLight = weight < 30;
  const isServedCountry = ['DE', 'FR'].includes(country);
  const isAvailable = stock > 0;
  return isLight && isServedCountry && isAvailable;
}`,
    related: ['refactoring/extract-method', 'refactoring/decompose-conditional'],
  },
  {
    slug: 'replace-temp-with-query',
    name: 'Replace Temp with Query',
    group: METHODS,
    summary: 'Replace a local variable with a method that calculates the value.',
    signs: ['A variable stands in the way of extracting a method.', 'Several methods calculate the same value.'],
    problem: 'A local variable can only be used in one method, so others repeat the calculation.',
    solution: 'Move the calculation into a method and call that instead.',
    leaveWhen: 'The calculation is slow, or its inputs change in between.',
    steps: [
      'Make sure the variable is assigned only once.',
      'Extract the calculation into a method without side effects.',
      'Replace each use of the variable.',
    ],
    pitfalls: ['Repeating an expensive calculation inside a loop.'],
    before: `class Order {
  private quantity = 3;
  private price = 40;
  total(): number {
    const base = this.quantity * this.price;
    return base > 100 ? base * 0.95 : base;
  }
}`,
    after: `class Order {
  private quantity = 3;
  private price = 40;
  total(): number { return this.base > 100 ? this.base * 0.95 : this.base; }
  private get base(): number { return this.quantity * this.price; }
}`,
    related: ['refactoring/extract-method', 'refactoring/extract-variable'],
  },
  {
    slug: 'move-method',
    name: 'Move Method',
    group: MOVING,
    summary: 'Move a method to the class whose data it uses most.',
    signs: ['A method uses another object more than its own.', 'Two classes know too much about each other.'],
    problem: 'Behaviour and data are in different classes and have to change together.',
    solution: 'Create the method in the other class and let the old place call it, or remove it.',
    leaveWhen: 'The method uses both classes equally and moving it only reverses the problem.',
    steps: [
      'Look at everything the method uses.',
      'Copy it to the target class and adapt it.',
      'Turn the old method into a call.',
      'Change the callers, then delete the old method.',
    ],
    pitfalls: ['Moving a method that subclasses override without checking them.'],
    before: `class Plan { isPremium = true; }

class Account {
  plan = new Plan();
  fee(days: number): number { return this.plan.isPremium ? 10 : days * 2; }
}`,
    after: `class Plan {
  isPremium = true;
  fee(days: number): number { return this.isPremium ? 10 : days * 2; }
}

class Account {
  plan = new Plan();
  fee(days: number): number { return this.plan.fee(days); }
}`,
    related: ['refactoring/extract-class'],
  },
  {
    slug: 'extract-class',
    name: 'Extract Class',
    group: MOVING,
    summary: 'Split a class that does two jobs into two classes.',
    signs: ['Some fields and methods form a group of their own.', 'The class changes for unrelated reasons.'],
    problem: 'Two jobs share one class, so each makes the other harder to understand.',
    solution: 'Create a class for one of the jobs and move its fields and methods there.',
    leaveWhen: 'The parts always change together and make no sense apart.',
    steps: [
      'Decide which job moves and name the new class.',
      'Hold the new class in a field of the old one.',
      'Move the fields, then the methods, with a test run after each.',
      'Decide whether callers may see the new class.',
    ],
    pitfalls: ['Leaving links in both directions between the two classes.'],
    before: `class Person {
  name = 'Ada';
  areaCode = '020';
  number = '1234';
  phone(): string { return \`(\${this.areaCode}) \${this.number}\`; }
}`,
    after: `class PhoneNumber {
  areaCode = '020';
  number = '1234';
  toString(): string { return \`(\${this.areaCode}) \${this.number}\`; }
}

class Person {
  name = 'Ada';
  private phoneNumber = new PhoneNumber();
  phone(): string { return this.phoneNumber.toString(); }
}`,
    related: ['refactoring/inline-class', 'refactoring/move-method'],
  },
  {
    slug: 'inline-class',
    name: 'Inline Class',
    group: MOVING,
    summary: 'Merge a class that does almost nothing into the class that uses it.',
    signs: ['A class has lost most of its content.', 'A class has exactly one user and no idea of its own.'],
    problem: 'A nearly empty class costs attention without helping.',
    solution: 'Move what is left into its user and delete it.',
    leaveWhen: 'The class expresses a concept that people talk about.',
    steps: [
      'Copy its members to the class that uses it.',
      'Change all the references.',
      'Delete the empty class.',
    ],
    pitfalls: ['Merging two classes that are both large.'],
    before: `class Counter {
  value = 0;
  increase(): void { this.value += 1; }
}

class Turnstile {
  private counter = new Counter();
  enter(): number { this.counter.increase(); return this.counter.value; }
}`,
    after: `class Turnstile {
  private visitors = 0;
  enter(): number { return ++this.visitors; }
}`,
    related: ['refactoring/extract-class', 'refactoring/inline-method'],
  },
  {
    slug: 'hide-delegate',
    name: 'Hide Delegate',
    group: MOVING,
    summary: 'Add a method to an object so that callers need not know the object behind it.',
    signs: ['Callers fetch one object only to reach another.'],
    problem: 'Callers depend on how objects are connected.',
    solution: 'Let the first object answer the question itself.',
    leaveWhen: 'Callers need many features of the second object. Forwarding all of them helps nobody.',
    steps: [
      'Add a method to the first object that asks the second.',
      'Change the callers.',
      'Hide the second object if nobody needs it any more.',
    ],
    pitfalls: ['Forwarding everything until the class is only a Middle Man.'],
    before: `class Department { manager = 'Grace'; }
class Employee { department = new Department(); }

const boss = new Employee().department.manager;`,
    after: `class Department { manager = 'Grace'; }
class Employee {
  #department = new Department();
  get manager(): string { return this.#department.manager; }
}

const boss = new Employee().manager;`,
    related: ['refactoring/remove-middle-man', 'patterns/facade'],
  },
  {
    slug: 'remove-middle-man',
    name: 'Remove Middle Man',
    group: MOVING,
    summary: 'Let callers use an object directly instead of through forwarding methods.',
    signs: ['Most methods of a class only forward calls.'],
    problem: 'Each new feature of the real object needs another forwarding method.',
    solution: 'Give callers the real object and delete the forwarding methods.',
    leaveWhen: 'The class protects callers from an object that changes often.',
    steps: [
      'Add an accessor for the real object.',
      'Change each caller to use it.',
      'Delete the forwarding methods.',
    ],
    pitfalls: ['Creating long message chains. Balance this with Hide Delegate.'],
    before: `class Engine { start(): string { return 'on'; } stop(): string { return 'off'; } }

class Car {
  private engine = new Engine();
  start(): string { return this.engine.start(); }
  stop(): string { return this.engine.stop(); }
}

new Car().start();`,
    after: `class Engine { start(): string { return 'on'; } stop(): string { return 'off'; } }

class Car {
  readonly engine = new Engine();
}

new Car().engine.start();`,
    related: ['refactoring/hide-delegate'],
  },
  {
    slug: 'replace-magic-number',
    name: 'Replace Magic Number with Constant',
    group: DATA,
    summary: 'Give a number with a special meaning a name.',
    signs: ['A number appears without an explanation.', 'The same number is written in several places.'],
    problem: 'Readers cannot tell what the number means, or whether two equal numbers are related.',
    solution: 'Declare a constant named after the meaning and use it everywhere.',
    leaveWhen: 'The number explains itself, such as 0 for an empty sum.',
    steps: [
      'Declare the constant.',
      'Check each use of the number and replace those with the same meaning.',
      'Run the tests.',
    ],
    pitfalls: ['Naming the constant after its value, such as NINE.'],
    before: `function fallEnergy(mass: number, height: number): number {
  return mass * 9.81 * height;
}`,
    after: `const GRAVITY = 9.81; // metres per second squared

function fallEnergy(mass: number, height: number): number {
  return mass * GRAVITY * height;
}`,
    related: ['refactoring/extract-variable', 'code-smells/comments'],
  },
  {
    slug: 'replace-value-with-object',
    name: 'Replace Data Value with Object',
    group: DATA,
    summary: 'Turn a plain value into a small type with its own rules.',
    signs: ['A string or number is checked or formatted in several places.'],
    problem: 'Rules about a value are spread over the code that uses it.',
    solution: 'Create a type that holds the value, checks it once and offers the operations it needs.',
    leaveWhen: 'The value has no rules or operations.',
    steps: [
      'Create a class with one read-only field.',
      'Check the rule in the constructor.',
      'Replace the plain value where it enters the system.',
      'Move the formatting and comparing code into the class.',
    ],
    pitfalls: ['Making the object changeable, so that shared copies affect each other.'],
    before: `function addPrices(a: number, b: number): string {
  return \`\${((a + b) / 100).toFixed(2)} EUR\`;
}`,
    after: `class Money {
  readonly cents: number;
  constructor(cents: number) {
    if (!Number.isInteger(cents)) throw new Error('Money needs whole cents');
    this.cents = cents;
  }
  plus(other: Money): Money { return new Money(this.cents + other.cents); }
  toString(): string { return \`\${(this.cents / 100).toFixed(2)} EUR\`; }
}`,
    related: ['refactoring/introduce-parameter-object', 'patterns/flyweight'],
  },
  {
    slug: 'encapsulate-field',
    name: 'Encapsulate Field',
    group: DATA,
    summary: 'Hide a public field behind methods that keep it valid.',
    signs: ['Outside code sets a field to values that make no sense.'],
    problem: 'Any code can change a public field, so the object cannot guarantee anything.',
    solution: 'Make the field private and offer only the access that callers need.',
    leaveWhen: 'The object is plain data without rules.',
    steps: [
      'Add a getter, and a method for each allowed change.',
      'Replace direct access from outside.',
      'Make the field private.',
    ],
    pitfalls: ['Adding a setter that accepts anything, which changes nothing.'],
    before: `class Thermostat { target = 20; }

const thermostat = new Thermostat();
thermostat.target = 900;`,
    after: `class Thermostat {
  #target = 20;
  get target(): number { return this.#target; }
  setTarget(degrees: number): void {
    if (degrees < 5 || degrees > 30) throw new RangeError('Between 5 and 30');
    this.#target = degrees;
  }
}`,
    related: ['refactoring/encapsulate-collection'],
  },
  {
    slug: 'encapsulate-collection',
    name: 'Encapsulate Collection',
    group: DATA,
    summary: 'Return a read-only view of a list and offer methods to change it.',
    signs: ['A getter returns the internal list itself.'],
    problem: 'Callers can add or remove items without the owner noticing.',
    solution: 'Expose the list as read-only and add methods such as add and remove.',
    leaveWhen: 'The collection is created for the caller and not kept.',
    steps: [
      'Add methods for the changes that callers make.',
      'Replace the direct changes.',
      'Return a read-only type or a copy.',
    ],
    pitfalls: ['Copying a very large list each time it is read.'],
    before: `class Course {
  students: string[] = [];
}

new Course().students.push('Ada', 'Ada');`,
    after: `class Course {
  #students = new Set<string>();
  get students(): readonly string[] { return [...this.#students]; }
  enrol(student: string): void { this.#students.add(student); }
}

new Course().enrol('Ada');`,
    related: ['refactoring/encapsulate-field', 'patterns/iterator'],
  },
  {
    slug: 'replace-type-code',
    name: 'Replace Type Code with Type',
    group: DATA,
    summary: 'Replace numbers or strings that mean "kind of" with a real type.',
    signs: ['Constants such as 0, 1 and 2 stand for kinds.', 'Any number is accepted where only three make sense.'],
    problem: 'The compiler cannot reject an invalid code, and readers must look up what each one means.',
    solution: 'Declare a type that allows only the valid kinds. Use subclasses when the kinds behave differently.',
    leaveWhen: 'The code comes from another system and is only passed on.',
    steps: [
      'Declare the type with its allowed values.',
      'Convert the raw code where data enters the program.',
      'Replace the old constants.',
    ],
    pitfalls: ['Keeping the raw code next to the new type, so that the two can disagree.'],
    before: `const LOW = 0;
const HIGH = 1;

function label(priority: number): string {
  return priority === HIGH ? 'urgent' : 'normal';
}

label(7); // accepted`,
    after: `type Priority = 'low' | 'high';

function label(priority: Priority): string {
  return priority === 'high' ? 'urgent' : 'normal';
}

label('high');`,
    related: ['refactoring/replace-conditional-with-polymorphism', 'patterns/state'],
  },
];
