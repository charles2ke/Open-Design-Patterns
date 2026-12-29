import type { CatalogEntry } from '../../types/catalog-entry';

const CHANGE = 'Change preventers';
const DISPENSABLES = 'Dispensables';
const COUPLERS = 'Couplers';

/** Code that resists change, could be removed, or knows too much about other code. */
export const changeAndCouplingSmells: CatalogEntry[] = [
  {
    slug: 'divergent-change',
    name: 'Divergent Change',
    group: CHANGE,
    summary: 'One class has to change for many unrelated reasons.',
    signs: [
      'Tax changes and layout changes edit the same file.',
      'The version history of the file mentions every team.',
    ],
    problem: 'Several responsibilities live in one class. People who work on different things meet in the same file and break each other’s code.',
    solution: 'Split the class so that each part has one reason to change.',
    leaveWhen: 'The reasons are so closely related that they always change together.',
    steps: [
      'List the last ten changes to the class and their reasons.',
      'Group the methods by reason.',
      'Extract a class for each group.',
    ],
    pitfalls: ['Splitting by technical type instead of by reason to change.'],
    before: `class Payslip {
  private gross = 3000;
  net(): number { return this.gross * 0.7; }                   // changes with tax law
  html(): string { return \`<b>\${this.net()}</b>\`; }            // changes with the design
}`,
    after: `class Payroll {
  net(gross: number): number { return gross * 0.7; }
}

class PayslipView {
  html(net: number): string { return \`<b>\${net}</b>\`; }
}`,
    related: ['refactoring/extract-class', 'refactoring/move-method', 'architecture/layered'],
  },
  {
    slug: 'shotgun-surgery',
    name: 'Shotgun Surgery',
    group: CHANGE,
    summary: 'One small change needs edits in many places.',
    signs: [
      'A new currency touches ten files.',
      'Bugs appear because somebody forgot one of the places.',
    ],
    problem: 'One responsibility is spread over many classes. It is the opposite of Divergent Change, where one class has many responsibilities.',
    solution: 'Bring the scattered pieces together in one class.',
    leaveWhen: 'The compiler lists every place that must change, and there are few of them.',
    steps: [
      'Make the change once and write down every place you touched.',
      'Move those pieces into one class.',
      'Remove classes that are now empty.',
    ],
    pitfalls: ['Gathering so much that the result becomes a Large Class.'],
    before: `const cartTotal = (amount: number): string => \`\${amount.toFixed(2)} €\`;
const invoiceTotal = (amount: number): string => \`\${amount.toFixed(2)} €\`;
const refundTotal = (amount: number): string => \`\${amount.toFixed(2)} €\`;`,
    after: `const formatMoney = (amount: number): string => \`\${amount.toFixed(2)} €\`;

const cartTotal = formatMoney;
const invoiceTotal = formatMoney;
const refundTotal = formatMoney;`,
    related: ['refactoring/move-method', 'refactoring/inline-class', 'patterns/facade'],
  },
  {
    slug: 'parallel-hierarchies',
    name: 'Parallel Inheritance Hierarchies',
    group: CHANGE,
    summary: 'Every new subclass here needs a matching subclass there.',
    signs: [
      'The names in two hierarchies share their prefixes, such as PdfExport and PdfExportDialog.',
      'A new type always means two or more new files.',
    ],
    problem: 'Two class trees grow in step. Forgetting a counterpart fails only at run time.',
    solution: 'Let one hierarchy refer to the other, then move behaviour until the second tree is no longer needed.',
    leaveWhen: 'The two trees belong to different layers and keeping them apart is worth the duplication.',
    steps: [
      'Let objects of one tree hold objects of the other.',
      'Move the methods and fields across.',
      'Delete the empty hierarchy.',
    ],
    pitfalls: ['Merging trees that vary independently. That case calls for a Bridge.'],
    before: `class Cat { name = 'cat'; }
class Dog { name = 'dog'; }
class CatSound { play(): string { return 'meow'; } }
class DogSound { play(): string { return 'woof'; } }`,
    after: `interface Animal { name: string; sound(): string }
class Cat implements Animal { name = 'cat'; sound(): string { return 'meow'; } }
class Dog implements Animal { name = 'dog'; sound(): string { return 'woof'; } }`,
    related: ['refactoring/move-method', 'patterns/bridge', 'patterns/abstract-factory'],
  },
  {
    slug: 'comments',
    name: 'Explanatory Comments',
    group: DISPENSABLES,
    summary: 'Comments explain what the code does because the code does not say it.',
    signs: [
      'A comment repeats the next line in words.',
      'A comment describes something the code no longer does.',
    ],
    problem: 'Comments are not checked by the compiler, so they drift away from the code. Readers then have two versions and must guess which is right.',
    solution: 'Improve names and extract methods until the comment adds nothing. Keep comments that explain why.',
    leaveWhen: 'The comment gives a reason, a warning or a link that code cannot express.',
    steps: [
      'Name a complicated expression with a variable.',
      'Extract a commented block into a method named after the comment.',
      'Delete the comment.',
    ],
    pitfalls: ['Deleting comments that explain why something surprising is needed.'],
    before: `function price(age: number, base: number): number {
  // children and seniors pay half
  if (age < 12 || age > 65) return base / 2;
  return base;
}`,
    after: `function price(age: number, base: number): number {
  const isChild = age < 12;
  const isSenior = age > 65;
  return isChild || isSenior ? base / 2 : base;
}`,
    related: ['refactoring/extract-variable', 'refactoring/extract-method', 'refactoring/rename-method'],
  },
  {
    slug: 'duplicate-code',
    name: 'Duplicate Code',
    group: DISPENSABLES,
    summary: 'The same logic exists in more than one place.',
    signs: [
      'A bug had to be fixed twice.',
      'Two blocks differ only in a name or a number.',
    ],
    problem: 'Copies drift apart. Each fix has to be repeated, and nobody knows how many copies exist.',
    solution: 'Keep one version and call it from every place.',
    leaveWhen: 'The code looks alike by accident and will change for different reasons.',
    steps: [
      'Make the copies identical first, turning differences into parameters.',
      'Extract the shared part.',
      'Replace the copies one by one and run the tests each time.',
    ],
    pitfalls: ['Merging too early and then adding a flag for every difference.'],
    before: `function memberPrice(price: number): number {
  const discounted = price * 0.9;
  return Math.round(discounted * 100) / 100;
}

function salePrice(price: number): number {
  const discounted = price * 0.7;
  return Math.round(discounted * 100) / 100;
}`,
    after: `function discount(price: number, factor: number): number {
  return Math.round(price * factor * 100) / 100;
}

const memberPrice = (price: number): number => discount(price, 0.9);
const salePrice = (price: number): number => discount(price, 0.7);`,
    related: ['refactoring/extract-method', 'refactoring/pull-up-method', 'refactoring/form-template-method', 'patterns/template-method'],
  },
  {
    slug: 'lazy-class',
    name: 'Lazy Class',
    group: DISPENSABLES,
    summary: 'A class does too little to be worth its own file.',
    signs: [
      'It has one method that calls another class.',
      'It was planned for growth that never came.',
    ],
    problem: 'Every class costs time to find, name and understand. This one gives nothing back.',
    solution: 'Move its content into the class that uses it and delete it.',
    leaveWhen: 'The small class gives a name to an important concept or marks a boundary.',
    steps: [
      'Check who uses the class.',
      'Move its members into the main user.',
      'Delete the class.',
    ],
    pitfalls: ['Removing small value types that prevent mistakes.'],
    before: `class NameFormatter {
  format(name: string): string { return name.trim(); }
}

class User {
  private formatter = new NameFormatter();
  name(text: string): string { return this.formatter.format(text); }
}`,
    after: `class User {
  name(text: string): string { return text.trim(); }
}`,
    related: ['refactoring/inline-class', 'refactoring/inline-method'],
  },
  {
    slug: 'data-class',
    name: 'Data Class',
    group: DISPENSABLES,
    summary: 'A class only holds fields, while other classes contain all of its logic.',
    signs: [
      'It consists of getters and setters.',
      'Several places calculate the same thing from its fields.',
    ],
    problem: 'Rules about the data live far away from it, so they get repeated, and anyone can put the object into an invalid state.',
    solution: 'Move the behaviour next to the data and hide the fields that nobody else needs.',
    leaveWhen: 'The object only carries data across a boundary, such as a JSON response.',
    steps: [
      'Make public fields private.',
      'Find code that calculates with the fields and move it in.',
      'Remove setters that nobody needs.',
    ],
    pitfalls: ['Adding unrelated work, such as saving to a database, to the class.'],
    before: `class Account { balance = 0; }

function withdraw(account: Account, amount: number): void {
  if (account.balance < amount) throw new Error('Not enough money');
  account.balance -= amount;
}`,
    after: `class Account {
  #balance = 0;
  get balance(): number { return this.#balance; }
  withdraw(amount: number): void {
    if (this.#balance < amount) throw new Error('Not enough money');
    this.#balance -= amount;
  }
}`,
    related: ['refactoring/encapsulate-field', 'refactoring/encapsulate-collection', 'refactoring/move-method'],
  },
  {
    slug: 'dead-code',
    name: 'Dead Code',
    group: DISPENSABLES,
    summary: 'Code that nothing runs any more.',
    signs: [
      'The editor greys it out, or coverage never reaches it.',
      'Old code is kept in a comment "just in case".',
    ],
    problem: 'People read, test and update code that has no effect. It also hides what the program really does.',
    solution: 'Delete it. Version control remembers it.',
    leaveWhen: 'The code is called from outside, by reflection, or by configuration that your tools cannot see.',
    steps: [
      'Confirm with search, compiler and coverage that nothing uses it.',
      'Delete it together with its tests.',
      'Remove parameters and imports that became unused.',
    ],
    pitfalls: ['Deleting a public function that other projects still call.'],
    before: `function total(prices: number[], _legacyRate?: number): number {
  return prices.reduce((sum, price) => sum + price, 0);
  // return prices.length * 9.99;
}`,
    after: `function total(prices: number[]): number {
  return prices.reduce((sum, price) => sum + price, 0);
}`,
    related: ['refactoring/inline-class', 'refactoring/inline-method'],
  },
  {
    slug: 'speculative-generality',
    name: 'Speculative Generality',
    group: DISPENSABLES,
    summary: 'Hooks, parameters and abstractions for a future that has not arrived.',
    signs: [
      'An interface has one implementation and no test needs a second.',
      'Only tests use a certain parameter.',
    ],
    problem: 'Guesses about the future cost effort today and are often wrong. They also hide the simple thing the code does.',
    solution: 'Remove the unused flexibility. Add it when a second case really exists.',
    leaveWhen: 'You publish a library, where adding an extension point later would break users.',
    steps: [
      'Find abstractions with only one user.',
      'Merge them into that user.',
      'Remove unused parameters.',
    ],
    pitfalls: ['Removing an interface that keeps a boundary testable.'],
    before: `interface GreetingStrategy { greet(name: string): string }
class DefaultGreeting implements GreetingStrategy {
  greet(name: string): string { return \`Hello \${name}\`; }
}
class Greeter {
  private strategy: GreetingStrategy = new DefaultGreeting();
  run(name: string): string { return this.strategy.greet(name); }
}`,
    after: `function greet(name: string): string {
  return \`Hello \${name}\`;
}`,
    related: ['refactoring/inline-class', 'refactoring/inline-method'],
  },
  {
    slug: 'feature-envy',
    name: 'Feature Envy',
    group: COUPLERS,
    summary: 'A method is more interested in another object than in its own.',
    signs: [
      'It calls five getters of another object and none of its own.',
      'It changes whenever the other class changes.',
    ],
    problem: 'Logic and data are in different places, so a change to the data breaks a distant method.',
    solution: 'Move the method, or the envious part of it, to the object that has the data.',
    leaveWhen: 'The separation is intended, as in a Strategy or a Visitor.',
    steps: [
      'Extract the envious part if only some lines are affected.',
      'Move it to the class whose data it uses most.',
      'Call the new method from the old place.',
    ],
    pitfalls: ['Moving display code into a domain object only because it reads its fields.'],
    before: `class Rectangle { width = 3; height = 4; }

class Painter {
  paintNeeded(wall: Rectangle): number { return (wall.width * wall.height) / 10; }
}`,
    after: `class Rectangle {
  width = 3;
  height = 4;
  area(): number { return this.width * this.height; }
}

class Painter {
  paintNeeded(wall: Rectangle): number { return wall.area() / 10; }
}`,
    related: ['refactoring/move-method', 'refactoring/extract-method', 'patterns/visitor'],
  },
  {
    slug: 'inappropriate-intimacy',
    name: 'Inappropriate Intimacy',
    group: COUPLERS,
    summary: 'Two classes use each other’s internal details.',
    signs: [
      'Each class changes the fields of the other.',
      'Neither can be tested or moved alone.',
    ],
    problem: 'The boundary between the classes exists only on paper. A change inside one breaks the other.',
    solution: 'Move the shared details to one side, or into a third class, and hide the rest.',
    leaveWhen: 'The classes are private parts of one module, such as a list and its nodes.',
    steps: [
      'List what each class uses of the other.',
      'Move methods and fields to where they are used most.',
      'Make the remaining details private.',
    ],
    pitfalls: ['Hiding the intimacy behind getters while the dependency stays.'],
    before: `class Team {
  members: Player[] = [];
}

class Player {
  team: Team | null = null;
  join(team: Team): void {
    this.team = team;
    team.members.push(this); // changes the insides of Team
  }
}`,
    after: `class Player {
  readonly name: string;
  constructor(name: string) { this.name = name; }
}

class Team {
  #members: Player[] = [];
  add(player: Player): void { this.#members.push(player); }
  has(player: Player): boolean { return this.#members.includes(player); }
}`,
    related: ['refactoring/move-method', 'refactoring/encapsulate-collection', 'refactoring/hide-delegate', 'patterns/mediator'],
  },
  {
    slug: 'message-chains',
    name: 'Message Chains',
    group: COUPLERS,
    summary: 'A caller walks through several objects to reach the one it needs.',
    signs: [
      'You see a.b().c().d() in many places.',
      'Restructuring one object breaks code that never used it directly.',
    ],
    problem: 'The caller depends on the whole route. A change to any object on the way breaks it.',
    solution: 'Ask the first object for what you want, and let it find the way.',
    leaveWhen: 'Every call returns the same kind of object, as in a fluent builder or an array pipeline.',
    steps: [
      'Find out what the caller really wants from the last object.',
      'Add a method for that to the first object.',
      'Replace the chains.',
    ],
    pitfalls: ['Adding so many forwarding methods that the class becomes a Middle Man.'],
    before: `interface Order { customer: { address: { city: string } } }

function shippingLabel(order: Order): string {
  return \`Ship to \${order.customer.address.city}\`;
}`,
    after: `class Order {
  #customer = { address: { city: 'Oslo' } };
  get shippingCity(): string { return this.#customer.address.city; }
}

function shippingLabel(order: Order): string {
  return \`Ship to \${order.shippingCity}\`;
}`,
    related: ['refactoring/hide-delegate', 'refactoring/extract-method', 'patterns/facade'],
  },
  {
    slug: 'middle-man',
    name: 'Middle Man',
    group: COUPLERS,
    summary: 'A class forwards nearly every call to another class.',
    signs: [
      'Most methods contain a single forwarding call.',
      'Each new feature adds one more forwarding method.',
    ],
    problem: 'The class adds a stop on the way without adding anything else.',
    solution: 'Let callers talk to the real object.',
    leaveWhen: 'The forwarding adds something, such as access control, caching or a stable public interface.',
    steps: [
      'Give callers access to the object behind it.',
      'Replace the forwarded calls.',
      'Delete the forwarding methods, and the class if nothing is left.',
    ],
    pitfalls: ['Removing a Proxy or Facade that is there for a reason.'],
    before: `class Printer { print(text: string): string { return text; } }

class PrintManager {
  private printer = new Printer();
  print(text: string): string { return this.printer.print(text); }
}

new PrintManager().print('hello');`,
    after: `class Printer { print(text: string): string { return text; } }

new Printer().print('hello');`,
    related: ['refactoring/remove-middle-man', 'refactoring/inline-method', 'patterns/proxy'],
  },
];
