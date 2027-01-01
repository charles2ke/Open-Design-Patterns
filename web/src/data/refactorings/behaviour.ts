import type { CatalogEntry } from '../../types/catalog-entry';

const CONDITIONALS = 'Simplifying conditionals';
const CALLS = 'Simplifying method calls';
const GENERALISATION = 'Dealing with generalisation';

export const behaviourRefactorings: CatalogEntry[] = [
  {
    slug: 'decompose-conditional',
    name: 'Decompose Conditional',
    group: CONDITIONALS,
    summary: 'Move the condition and its branches into named methods.',
    signs: ['A condition combines several comparisons.', 'The branches are longer than a line or two.'],
    problem: 'Readers see the details of each case but not the reason for the decision.',
    solution: 'Name the condition and each branch, so that the decision reads like a sentence.',
    leaveWhen: 'The condition is a single, well-named boolean.',
    steps: [
      'Extract the condition into a function named after its meaning.',
      'Extract each branch.',
      'Run the tests.',
    ],
    pitfalls: ['Naming the function after its comparison instead of its meaning.'],
    before: `function charge(month: number, nights: number): number {
  if (month >= 6 && month <= 8) return nights * 120 + 30;
  return nights * 80;
}`,
    after: `const isSummer = (month: number): boolean => month >= 6 && month <= 8;
const summerCharge = (nights: number): number => nights * 120 + 30;
const regularCharge = (nights: number): number => nights * 80;

function charge(month: number, nights: number): number {
  return isSummer(month) ? summerCharge(nights) : regularCharge(nights);
}`,
    related: ['refactoring/extract-method', 'refactoring/consolidate-conditional'],
  },
  {
    slug: 'consolidate-conditional',
    name: 'Consolidate Conditional Expression',
    group: CONDITIONALS,
    summary: 'Join several checks that lead to the same result.',
    signs: ['Consecutive ifs return the same value.'],
    problem: 'Separate checks look like separate rules although they express a single one.',
    solution: 'Combine them into one condition and give it a name.',
    leaveWhen: 'The checks are independent rules that only happen to have the same result today.',
    steps: [
      'Check that the conditions have no side effects.',
      'Combine them with "or" or "and".',
      'Extract the result into a named function.',
    ],
    pitfalls: ['Changing the order of checks when one protects another from a null value.'],
    before: `function sickPay(years: number, isPartTime: boolean): number {
  if (years < 1) return 0;
  if (isPartTime) return 0;
  return 100;
}`,
    after: `function sickPay(years: number, isPartTime: boolean): number {
  const isNotEligible = years < 1 || isPartTime;
  return isNotEligible ? 0 : 100;
}`,
    related: ['refactoring/decompose-conditional', 'refactoring/guard-clauses', 'code-smells/duplicate-code'],
  },
  {
    slug: 'guard-clauses',
    name: 'Replace Nested Conditional with Guard Clauses',
    group: CONDITIONALS,
    summary: 'Handle special cases first and return, so that the main path is not indented.',
    signs: ['The most important line is the most deeply indented one.', 'An else branch is far away from its if.'],
    problem: 'Nested branches give special cases the same weight as the normal case.',
    solution: 'Check each special case at the top and leave the function early.',
    leaveWhen: 'Both branches are equally normal. An if with an else shows that better.',
    steps: [
      'Take the outermost special case.',
      'Turn it into a check that returns.',
      'Remove the else and repeat.',
    ],
    pitfalls: ['Returning early past code that must run, such as cleaning up.'],
    before: `function pay(isRetired: boolean, isOnLeave: boolean): number {
  let result: number;
  if (isRetired) {
    result = 500;
  } else {
    if (isOnLeave) {
      result = 800;
    } else {
      result = 2000;
    }
  }
  return result;
}`,
    after: `function pay(isRetired: boolean, isOnLeave: boolean): number {
  if (isRetired) return 500;
  if (isOnLeave) return 800;
  return 2000;
}`,
    related: ['refactoring/consolidate-conditional', 'code-smells/long-method'],
  },
  {
    slug: 'replace-conditional-with-polymorphism',
    name: 'Replace Conditional with Polymorphism',
    group: CONDITIONALS,
    summary: 'Move each branch of a type check into a class of its own.',
    signs: ['The same type is checked in several places.', 'New kinds are added regularly.'],
    problem: 'Each new kind means editing every conditional that lists the kinds.',
    solution: 'Give all kinds one interface and put each branch into the matching class.',
    leaveWhen: 'There is one simple conditional and the list of kinds rarely changes.',
    steps: [
      'Create an interface with the method that varies.',
      'Create a class for each branch and move the code.',
      'Create the right object in one place.',
      'Replace the conditional with a call.',
    ],
    pitfalls: ['Spreading one readable table of cases over many files.'],
    before: `function speed(bird: 'european' | 'african', coconuts: number): number {
  if (bird === 'african') return 40 - 2 * coconuts;
  return 35;
}`,
    after: `interface Bird { speed(): number }

class EuropeanSwallow implements Bird {
  speed(): number { return 35; }
}

class AfricanSwallow implements Bird {
  private coconuts: number;
  constructor(coconuts: number) { this.coconuts = coconuts; }
  speed(): number { return 40 - 2 * this.coconuts; }
}`,
    related: ['refactoring/replace-type-code', 'patterns/strategy', 'patterns/state', 'patterns/factory-method'],
  },
  {
    slug: 'introduce-null-object',
    name: 'Introduce Null Object',
    group: CONDITIONALS,
    summary: 'Use an object with neutral behaviour instead of checking for null everywhere.',
    signs: ['Many callers make the same null check and use the same default.'],
    problem: 'Each caller must remember the check, and the default is repeated.',
    solution: 'Return an object with the same interface that does nothing or gives the default.',
    leaveWhen: 'A missing value is an error that callers must notice.',
    steps: [
      'Create a class with the same interface and neutral answers.',
      'Return it instead of null.',
      'Remove the null checks.',
    ],
    pitfalls: ['Hiding a real failure behind silent default behaviour.'],
    before: `interface Logger { log(text: string): void }

function save(name: string, logger: Logger | null): string {
  if (logger !== null) logger.log('saving');
  if (logger !== null) logger.log('saved');
  return name;
}`,
    after: `interface Logger { log(text: string): void }
const silentLogger: Logger = { log() {} };

function save(name: string, logger: Logger = silentLogger): string {
  logger.log('saving');
  logger.log('saved');
  return name;
}`,
    related: ['refactoring/replace-conditional-with-polymorphism', 'patterns/strategy'],
  },
  {
    slug: 'rename-method',
    name: 'Rename Method',
    group: CALLS,
    summary: 'Change a name so that it says what the method does.',
    signs: ['You have to open the method to know what it does.', 'The name was right once, but the code changed.'],
    problem: 'A misleading name causes wrong calls and wasted reading.',
    solution: 'Choose a name that describes the result, and change every caller.',
    leaveWhen: 'The name is a published interface. Add the new name and keep the old one for a while.',
    steps: [
      'Describe the method in one sentence and derive the name from it.',
      'Rename it with the tool of your editor.',
      'For public code, keep the old name as a deprecated alias.',
    ],
    pitfalls: ['Missing callers that use the name as text, such as templates.'],
    before: `function calc(birthYear: number, year: number): number {
  return year - birthYear;
}`,
    after: `function ageInYear(birthYear: number, year: number): number {
  return year - birthYear;
}`,
    related: ['refactoring/extract-method'],
  },
  {
    slug: 'introduce-parameter-object',
    name: 'Introduce Parameter Object',
    group: CALLS,
    summary: 'Replace parameters that belong together with one object.',
    signs: ['Several functions take the same group of parameters.', 'Calls are hard to read without checking the order.'],
    problem: 'The group has a meaning, but no name and no home for its rules.',
    solution: 'Create a type for the group and pass that.',
    leaveWhen: 'The parameters have nothing to do with each other.',
    steps: [
      'Create the type with the grouped values.',
      'Add it as a parameter and change the callers.',
      'Remove the old parameters.',
      'Move behaviour that belongs to the group into the type.',
    ],
    pitfalls: ['Grouping values only to make the list shorter.'],
    before: `function isFree(room: string, from: number, to: number): boolean {
  return room !== '' && from < to;
}`,
    after: `interface TimeSlot { from: number; to: number }

function isFree(room: string, slot: TimeSlot): boolean {
  return room !== '' && slot.from < slot.to;
}`,
    related: ['refactoring/preserve-whole-object', 'patterns/builder'],
  },
  {
    slug: 'preserve-whole-object',
    name: 'Preserve Whole Object',
    group: CALLS,
    summary: 'Pass an object instead of several values taken from it.',
    signs: ['A caller reads three fields of an object only to pass them on.'],
    problem: 'Each time the function needs one more value, every caller must change.',
    solution: 'Pass the object and let the function read what it needs.',
    leaveWhen: 'The function should not depend on that type, for example because it is in a lower layer.',
    steps: [
      'Add the object as a parameter.',
      'Read the values from it inside the function.',
      'Remove the old parameters.',
    ],
    pitfalls: ['Giving a simple function a dependency on a large type.'],
    before: `interface Day { low: number; high: number }

function isWithin(low: number, high: number): boolean {
  return low >= 10 && high <= 25;
}

const today: Day = { low: 12, high: 20 };
isWithin(today.low, today.high);`,
    after: `interface Day { low: number; high: number }

function isWithin(day: Day): boolean {
  return day.low >= 10 && day.high <= 25;
}

isWithin({ low: 12, high: 20 });`,
    related: ['refactoring/introduce-parameter-object'],
  },
  {
    slug: 'separate-query-from-modifier',
    name: 'Separate Query from Modifier',
    group: CALLS,
    summary: 'Split a method that both returns a value and changes something.',
    signs: ['Calling a getter twice gives different results.', 'A name that starts with "get" also saves something.'],
    problem: 'Callers cannot ask a question without causing a change.',
    solution: 'Create one method that answers and another one that changes.',
    leaveWhen: 'Both must happen as one step, such as taking the next item from a queue.',
    steps: [
      'Copy the method and remove the change from the copy.',
      'Remove the return value from the original.',
      'Let callers call both where they need both.',
    ],
    pitfalls: ['Splitting an operation that must stay atomic when threads compete.'],
    before: `class Alarm {
  private sent: string[] = [];
  findIntruder(people: string[]): string | undefined {
    const intruder = people.find((name) => name === 'Eve');
    if (intruder !== undefined) this.sent.push(intruder);
    return intruder;
  }
}`,
    after: `class Alarm {
  private sent: string[] = [];
  findIntruder(people: string[]): string | undefined {
    return people.find((name) => name === 'Eve');
  }
  report(name: string): void { this.sent.push(name); }
}`,
    related: ['architecture/cqrs', 'patterns/command'],
  },
  {
    slug: 'replace-constructor-with-factory',
    name: 'Replace Constructor with Factory Method',
    group: CALLS,
    summary: 'Create objects through a named method instead of the constructor.',
    signs: ['A constructor argument selects the kind of object.', 'Two ways of creating an object need the same parameter types.'],
    problem: 'A constructor has no name of its own and always returns exactly its class.',
    solution: 'Offer named creation methods, and hide the constructor if they are the only right way.',
    leaveWhen: 'There is one obvious way to create the object.',
    steps: [
      'Add a static method that calls the constructor.',
      'Change the callers.',
      'Make the constructor private.',
    ],
    pitfalls: ['Adding a factory class where a single static method is enough.'],
    before: `class Color {
  readonly hex: string;
  constructor(value: string, isName: boolean) {
    this.hex = isName && value === 'red' ? '#ff0000' : value;
  }
}

new Color('red', true);`,
    after: `class Color {
  readonly hex: string;
  private constructor(hex: string) { this.hex = hex; }
  static fromHex(hex: string): Color { return new Color(hex); }
  static red(): Color { return new Color('#ff0000'); }
}

Color.red();`,
    related: ['patterns/factory-method', 'patterns/singleton', 'code-smells/long-parameter-list'],
  },
  {
    slug: 'pull-up-method',
    name: 'Pull Up Method',
    group: GENERALISATION,
    summary: 'Move a method that subclasses repeat into their parent.',
    signs: ['Two subclasses contain the same method.'],
    problem: 'Copies in sibling classes drift apart when only one of them is fixed.',
    solution: 'Keep a single copy in the parent class.',
    leaveWhen: 'The methods only look alike and serve different rules.',
    steps: [
      'Make the copies identical.',
      'Move the fields they use to the parent.',
      'Move one copy to the parent and delete the others.',
    ],
    pitfalls: ['Pulling up a method that not every subclass should have.'],
    before: `class Employee { name = ''; }
class Engineer extends Employee { badge(): string { return this.name.toUpperCase(); } }
class Seller extends Employee { badge(): string { return this.name.toUpperCase(); } }`,
    after: `class Employee {
  name = '';
  badge(): string { return this.name.toUpperCase(); }
}
class Engineer extends Employee {}
class Seller extends Employee {}`,
    related: ['refactoring/push-down-method', 'refactoring/form-template-method'],
  },
  {
    slug: 'push-down-method',
    name: 'Push Down Method',
    group: GENERALISATION,
    summary: 'Move a method from the parent to the only subclass that needs it.',
    signs: ['A parent method makes sense for only some of the subclasses.'],
    problem: 'Subclasses offer something they cannot do.',
    solution: 'Move the method down to where it is used.',
    leaveWhen: 'Callers use the method through the parent type.',
    steps: [
      'Copy the method into the subclasses that need it.',
      'Remove it from the parent.',
      'Fix the callers that the compiler reports.',
    ],
    pitfalls: ['Creating copies when several subclasses need it. Add a class in between instead.'],
    before: `class Animal {
  eat(): string { return 'yum'; }
  bark(): string { return 'woof'; }
}
class Dog extends Animal {}
class Fish extends Animal {}`,
    after: `class Animal {
  eat(): string { return 'yum'; }
}
class Dog extends Animal { bark(): string { return 'woof'; } }
class Fish extends Animal {}`,
    related: ['refactoring/pull-up-method'],
  },
  {
    slug: 'extract-interface',
    name: 'Extract Interface',
    group: GENERALISATION,
    summary: 'Describe the part of a class that a caller really uses.',
    signs: ['A caller uses two methods of a large class.', 'A test needs a simple substitute.'],
    problem: 'Callers depend on a whole class although they need only a little of it.',
    solution: 'Declare an interface with the needed methods and depend on that.',
    leaveWhen: 'There is one implementation and no caller or test needs another.',
    steps: [
      'Collect the methods that the caller uses.',
      'Declare an interface with them, named after the role.',
      'Change the type in the caller.',
    ],
    pitfalls: ['Copying every public method into the interface.'],
    before: `class FileStore {
  read(name: string): string { return name; }
  write(name: string, text: string): string { return name + text; }
  compress(): void {}
}

function show(store: FileStore): string { return store.read('a.txt'); }`,
    after: `interface TextSource { read(name: string): string }

class FileStore implements TextSource {
  read(name: string): string { return name; }
  write(name: string, text: string): string { return name + text; }
  compress(): void {}
}

function show(source: TextSource): string { return source.read('a.txt'); }`,
    related: ['architecture/hexagonal', 'patterns/adapter', 'patterns/strategy'],
  },
  {
    slug: 'form-template-method',
    name: 'Form Template Method',
    group: GENERALISATION,
    summary: 'Put the common order of steps into the parent and let subclasses fill in the differences.',
    signs: ['Two subclasses run the same steps in the same order with different details.'],
    problem: 'The shared procedure is copied, so a change to the order has to be made in every copy.',
    solution: 'Move the procedure up and call methods that subclasses implement.',
    leaveWhen: 'The steps vary in several ways at once. Passing functions or a Strategy is more flexible.',
    steps: [
      'Split both methods into steps with the same names.',
      'Pull up the steps that are identical.',
      'Move the procedure into the parent.',
      'Declare the remaining steps as abstract.',
    ],
    pitfalls: ['Adding so many hooks that the procedure can no longer be followed.'],
    before: `class TextReport { build(): string { return ['Title', '-----', 'body'].join('\\n'); } }
class MarkdownReport { build(): string { return ['# Title', '', 'body'].join('\\n'); } }`,
    after: `abstract class Report {
  build(): string { return [...this.heading('Title'), 'body'].join('\\n'); }
  protected abstract heading(text: string): string[];
}
class TextReport extends Report {
  protected heading(text: string): string[] { return [text, '-'.repeat(text.length)]; }
}
class MarkdownReport extends Report {
  protected heading(text: string): string[] { return [\`# \${text}\`, '']; }
}`,
    related: ['refactoring/pull-up-method', 'patterns/template-method', 'patterns/strategy'],
  },
  {
    slug: 'replace-inheritance-with-delegation',
    name: 'Replace Inheritance with Delegation',
    group: GENERALISATION,
    summary: 'Hold another object in a field instead of inheriting from it.',
    signs: ['A subclass uses only a small part of its parent.', 'The sentence "it is a kind of" is not true.'],
    problem: 'The subclass exposes everything of its parent, including methods that break it.',
    solution: 'Keep the former parent in a field and forward only the methods that make sense.',
    leaveWhen: 'The subclass can stand in for the parent everywhere.',
    steps: [
      'Add a field that holds the former parent.',
      'Let the methods use the field.',
      'Remove the inheritance.',
      'Add forwarding methods where callers still need them.',
    ],
    pitfalls: ['Forwarding every method, which recreates the problem.'],
    before: `class Cache extends Map<string, string> {
  remember(key: string, value: string): void { this.set(key, value.trim()); }
}

new Cache().set('a', '  not trimmed  ');`,
    after: `class Cache {
  #entries = new Map<string, string>();
  remember(key: string, value: string): void { this.#entries.set(key, value.trim()); }
  recall(key: string): string | undefined { return this.#entries.get(key); }
}

new Cache().remember('a', '  trimmed  ');`,
    related: ['patterns/decorator', 'patterns/proxy', 'patterns/bridge'],
  },
];
