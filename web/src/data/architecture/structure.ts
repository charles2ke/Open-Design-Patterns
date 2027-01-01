import type { ArchitecturePattern } from '../../types/architecture-pattern';

export const structurePatterns: ArchitecturePattern[] = [
  {
    slug: 'layered',
    name: 'Layered Architecture',
    category: 'Code organisation',
    intent: 'Split a system into layers where each layer only calls the one below it.',
    useWhen: 'A business application has clear screens, rules and storage, and one team owns all three.',
    flow: [
      'The presentation layer turns a request into a call',
      'The business layer applies the rules',
      'The data layer reads or writes storage',
      'The result travels back up',
    ],
    problem:
      'Request parsing, business rules and SQL sit in the same functions. A change to one of them risks the others, and no rule can be tested without a database.',
    solution:
      'Give each concern its own layer with a small public surface. Calls only go downwards, so a layer can change as long as its surface stays the same.',
    structure: {
      boxes: [
        { name: 'OrderController', members: ['+ postOrder(body)'], at: [0, 0] },
        { name: 'OrderService', members: ['+ place(order)'], at: [1, 0] },
        { name: 'OrderRepository', members: ['+ save(order)'], at: [2, 0] },
      ],
      links: [
        { from: 'OrderController', to: 'OrderService', kind: 'uses' },
        { from: 'OrderService', to: 'OrderRepository', kind: 'uses' },
      ],
    },
    participants: [
      { name: 'OrderController', role: 'Translates HTTP requests into calls and results into responses.' },
      { name: 'OrderService', role: 'Holds the business rules and knows nothing about HTTP.' },
      { name: 'OrderRepository', role: 'Hides how orders are stored.' },
    ],
    pseudocode: `controller.postOrder(body)
  order = parse(body)
  return toResponse(service.place(order))

service.place(order)
  reject if order breaks a rule
  repository.save(order)`,
    steps: [
      'List the concerns that change for different reasons, usually presentation, rules and storage.',
      'Create one module per concern and move code into it, starting with the SQL.',
      'Pass plain data between layers, not HTTP or database types.',
      'Add an import rule to the linter so that no layer calls upwards.',
    ],
    realWorld: 'A web shop where controllers call services and services call repositories.',
    whenNotToUse: 'The program is a small script, or most features only pass data straight through.',
    pros: [
      'Most developers recognise the structure at once.',
      'Rules can be tested without a web server.',
    ],
    cons: [
      'One feature often touches every layer.',
      'Business rules still depend on the data layer below them.',
    ],
    pitfalls: [
      'Returning database entities all the way to the user interface.',
      'Letting a controller skip the service "just this once".',
    ],
    misuse: [
      {
        name: 'Pass-through layers',
        symptom: 'Most service methods contain one line that calls the repository.',
        instead: 'Let simple reads go directly to a query, and keep the service for real rules.',
        better: 'architecture/cqrs',
      },
      {
        name: 'Rules that need the database to run',
        symptom: 'Every business test starts a database, because the service imports the ORM.',
        instead: 'Turn the dependency around so that storage depends on the rules.',
        better: 'architecture/hexagonal',
      },
    ],
    caseStudies: [
      {
        project: 'Spring PetClinic: OwnerController',
        url: 'https://github.com/spring-projects/spring-petclinic/blob/main/src/main/java/org/springframework/samples/petclinic/owner/OwnerController.java',
        note: 'The controller talks to a repository directly, a two-layer variant that suits its simple rules.',
      },
    ],
    related: ['architecture/hexagonal', 'patterns/facade'],
    typescript: `interface Order { id: string; total: number }

class OrderRepository {
  private rows = new Map<string, Order>();
  save(order: Order): void { this.rows.set(order.id, order); }
  count(): number { return this.rows.size; }
}

function isOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) return false;
  const order = value as Record<string, unknown>;
  return typeof order.id === 'string'
    && order.id.length > 0
    && typeof order.total === 'number'
    && Number.isFinite(order.total);
}

class OrderService {
  private repository: OrderRepository;
  constructor(repository: OrderRepository) { this.repository = repository; }
  place(order: Order): void {
    if (order.total <= 0) throw new Error('An order needs a positive total');
    this.repository.save(order);
  }
}

class OrderController {
  private service: OrderService;
  constructor(service: OrderService) { this.service = service; }
  post(body: string): string {
    try {
      const order: unknown = JSON.parse(body);
      if (!isOrder(order)) throw new Error('Invalid order: id and total are required');
      this.service.place(order);
      return '201 Created';
    } catch (error) {
      return \`400 \${(error as Error).message}\`;
    }
  }
}

const repository = new OrderRepository();
const controller = new OrderController(new OrderService(repository));
console.log(controller.post('{"id":"a1","total":30}'));
console.log(controller.post('{"id":"a2","total":0}'));
console.log(controller.post('{}'));
console.log(controller.post('{"id":7,"total":"30"}'));
console.log('stored orders:', repository.count());`,
  },
  {
    slug: 'hexagonal',
    name: 'Hexagonal Architecture',
    category: 'Code organisation',
    intent: 'Keep business rules in a core that reaches the outside world only through interfaces it owns.',
    useWhen: 'Rules are valuable and long-lived, while databases, queues and user interfaces change.',
    flow: [
      'A driving adapter receives a request',
      'It calls a port of the core',
      'The core applies its rules',
      'The core calls an outgoing port, which an adapter implements',
    ],
    problem:
      'Business rules import the database client and the payment library. Replacing either means editing the rules, and testing them needs both systems running.',
    solution:
      'Let the core define interfaces (ports) for what it needs. Adapters at the edge implement those ports, so every dependency points towards the core.',
    structure: {
      boxes: [
        { name: 'HttpAdapter', members: ['+ handle(request)'], at: [0, 0] },
        { name: 'CheckoutCore', members: ['+ checkout(cart)'], at: [1, 0] },
        { name: 'PaymentPort', isAbstract: true, members: ['+ charge(amount)'], at: [2, 0] },
        { name: 'CardAdapter', members: ['+ charge(amount)'], at: [2, 1] },
      ],
      links: [
        { from: 'HttpAdapter', to: 'CheckoutCore', kind: 'uses' },
        { from: 'CheckoutCore', to: 'PaymentPort', kind: 'uses' },
        { from: 'CardAdapter', to: 'PaymentPort', kind: 'implements' },
      ],
    },
    participants: [
      { name: 'HttpAdapter', role: 'Drives the core on behalf of a user or another system.' },
      { name: 'CheckoutCore', role: 'Contains the rules and imports no framework.' },
      { name: 'PaymentPort', role: 'States what the core needs, in the words of the core.' },
      { name: 'CardAdapter', role: 'Fulfils the port with a real payment provider.' },
    ],
    pseudocode: `interface PaymentPort
  charge(amount)

class CheckoutCore(payments: PaymentPort)
  checkout(cart)
    total = sum of cart prices
    payments.charge(total)

core = new CheckoutCore(new CardAdapter())   // only start-up code knows both`,
    steps: [
      'Write down what the core needs from outside, one small interface for each need.',
      'Move the rules into a module that imports only those interfaces.',
      'Implement each interface in an adapter, with an in-memory version for tests.',
      'Connect the core to its adapters in one start-up file.',
    ],
    realWorld: 'An insurance pricing engine used by a website, a batch job and partner systems.',
    whenNotToUse: 'The application mostly stores and shows data, with few rules worth protecting.',
    pros: [
      'Rules run in fast tests with in-memory adapters.',
      'Outside technology can be replaced one adapter at a time.',
    ],
    cons: [
      'More interfaces and mapping code than a layered design.',
      'New team members need time to learn where code belongs.',
    ],
    pitfalls: [
      'Leaking library types, such as an ORM entity, through a port.',
      'Designing a port around one supplier instead of the need of the core.',
    ],
    misuse: [
      {
        name: 'Ports for everything',
        symptom: 'Every class has an interface with exactly one implementation, including pure functions.',
        instead: 'Add ports only at the edge of the system: storage, network, clock and messages.',
      },
      {
        name: 'Hexagon around a form',
        symptom: 'A form that saves five fields passes through four mappings.',
        instead: 'Use plain layers until there are rules to protect.',
        better: 'architecture/layered',
      },
    ],
    caseStudies: [
      {
        project: 'Clean Architecture solution template',
        url: 'https://github.com/jasontaylordev/CleanArchitecture',
        note: 'A .NET template built on the same idea: dependencies point inwards to the domain.',
      },
      {
        project: 'Wild Workouts (Go)',
        url: 'https://github.com/ThreeDotsLabs/wild-workouts-go-ddd-example',
        note: 'A sample application, with articles, that is refactored towards Clean Architecture.',
      },
    ],
    related: ['architecture/layered', 'patterns/adapter', 'patterns/strategy'],
    typescript: `interface PaymentPort { charge(amount: number): boolean }

class CheckoutCore {
  private payments: PaymentPort;
  constructor(payments: PaymentPort) { this.payments = payments; }
  checkout(prices: number[]): string {
    const total = prices.reduce((sum, price) => sum + price, 0);
    return this.payments.charge(total) ? \`paid \${total}\` : 'payment refused';
  }
}

class CardAdapter implements PaymentPort {
  charge(amount: number): boolean {
    console.log(\`card provider charges \${amount}\`);
    return true;
  }
}

class RefusingAdapter implements PaymentPort {
  charge(): boolean { return false; }
}

console.log(new CheckoutCore(new CardAdapter()).checkout([10, 15]));
console.log(new CheckoutCore(new RefusingAdapter()).checkout([10]));`,
  },
  {
    slug: 'cqrs',
    name: 'CQRS',
    category: 'Data and consistency',
    intent: 'Use one model to change data and a different model to read it.',
    useWhen: 'Reads and writes need different shapes, or very different scale.',
    flow: [
      'A command reaches the write model',
      'The write model checks the rules and saves',
      'A projection updates the read model',
      'Queries read the prepared view',
    ],
    problem:
      'One model serves both the rules for changing data and every screen that shows it. The rules drown in display fields, and screens need slow joins.',
    solution:
      'Handle commands with a model built around rules, and queries with views built around screens. Update the views whenever the write side changes.',
    structure: {
      boxes: [
        { name: 'Client', at: [0, 0] },
        { name: 'CommandHandler', members: ['+ handle(command)'], at: [1, 0] },
        { name: 'WriteModel', members: ['- orders'], at: [2, 0] },
        { name: 'QueryHandler', members: ['+ topCustomers()'], at: [0, 1] },
        { name: 'ReadModel', members: ['- totalsByCustomer'], at: [1, 1] },
        { name: 'Projection', members: ['+ apply(change)'], at: [2, 1] },
      ],
      links: [
        { from: 'Client', to: 'CommandHandler', kind: 'uses' },
        { from: 'Client', to: 'QueryHandler', kind: 'uses' },
        { from: 'CommandHandler', to: 'WriteModel', kind: 'uses' },
        { from: 'WriteModel', to: 'Projection', kind: 'uses' },
        { from: 'Projection', to: 'ReadModel', kind: 'uses' },
        { from: 'QueryHandler', to: 'ReadModel', kind: 'uses' },
      ],
    },
    participants: [
      { name: 'CommandHandler', role: 'Accepts one intention, such as "place order", and enforces rules.' },
      { name: 'WriteModel', role: 'Is the source of truth.' },
      { name: 'Projection', role: 'Turns each change into updates of the views.' },
      { name: 'ReadModel', role: 'Stores data in the shape a screen needs.' },
      { name: 'QueryHandler', role: 'Returns views and never changes anything.' },
    ],
    pseudocode: `handle(PlaceOrder command)
  check the rules
  orders.add(command)
  projection.apply(command)

projection.apply(order)
  totals[order.customer] += order.amount

topCustomers()
  return totals sorted by amount`,
    steps: [
      'Split the service interface into commands and queries. Many systems can stop here.',
      'Give the slowest or most awkward query its own view.',
      'Update the view from the write side, in the same transaction or through events.',
      'If the view lags behind, tell users, for example with "updated a moment ago".',
    ],
    realWorld: 'A marketplace that accepts few orders but shows sales dashboards all day.',
    whenNotToUse: 'Reads and writes have the same shape, as in simple record keeping.',
    pros: [
      'Each side can be optimised and scaled alone.',
      'Views can be deleted and rebuilt from the write side.',
    ],
    cons: [
      'Two models must be kept in step.',
      'Views updated later show old data for a moment.',
    ],
    pitfalls: [
      'Checking a rule against a view that may be out of date.',
      'Having no way to rebuild a view after a bug in a projection.',
    ],
    misuse: [
      {
        name: 'Two databases on day one',
        symptom: 'The team runs a message broker and a second database for a few hundred rows.',
        instead: 'Separate commands and queries in code, on one database, until numbers demand more.',
      },
      {
        name: 'CQRS for the whole system',
        symptom: 'Even the settings page has commands, projections and events.',
        instead: 'Apply it to the one area with difficult reads and use plain layers elsewhere.',
        better: 'architecture/layered',
      },
    ],
    caseStudies: [
      {
        project: 'Modular Monolith with DDD',
        url: 'https://github.com/kgrzybek/modular-monolith-with-ddd',
        note: 'A documented .NET application that processes commands and queries differently.',
      },
      {
        project: 'Axon Framework',
        url: 'https://github.com/AxonIQ/AxonFramework',
        note: 'A Java framework with separate handling of commands, events and queries.',
      },
    ],
    related: ['architecture/event-sourcing', 'architecture/layered', 'patterns/command'],
    typescript: `interface PlaceOrder { customer: string; amount: number }

const orders: PlaceOrder[] = [];                    // write model
const totalsByCustomer = new Map<string, number>(); // read model

function project(order: PlaceOrder): void {
  const total = totalsByCustomer.get(order.customer) ?? 0;
  totalsByCustomer.set(order.customer, total + order.amount);
}

function handle(command: PlaceOrder): void {
  if (command.amount <= 0) throw new Error('Amount must be positive');
  orders.push(command);
  project(command);
}

function topCustomers(): string[] {
  return [...totalsByCustomer]
    .sort(([, a], [, b]) => b - a)
    .map(([customer, total]) => \`\${customer}: \${total}\`);
}

handle({ customer: 'Ada', amount: 20 });
handle({ customer: 'Linus', amount: 50 });
handle({ customer: 'Ada', amount: 45 });
console.log(topCustomers().join('\\n'));

totalsByCustomer.clear();
orders.forEach(project);
console.log('rebuilt view:', topCustomers()[0]);`,
  },
  {
    slug: 'event-sourcing',
    name: 'Event Sourcing',
    category: 'Data and consistency',
    intent: 'Store every change as an event and derive the current state by replaying them.',
    useWhen: 'History is part of the product, as in accounting, audits or undo.',
    flow: [
      'A command arrives',
      'The past events are replayed into the current state',
      'The rules accept or reject the command',
      'New events are appended, never changed',
    ],
    problem:
      'A table holds only the latest value. Nobody can tell how an account reached its balance, and an update that loses information cannot be undone.',
    solution:
      'Append facts such as "deposited 50" to a log and never edit them. The state is the result of applying the events in order.',
    structure: {
      boxes: [
        { name: 'CommandHandler', members: ['+ withdraw(amount)'], at: [0, 0] },
        { name: 'EventStore', members: ['+ append(events)', '+ load(accountId)'], at: [1, 0] },
        { name: 'Account', members: ['- balance', '+ apply(event)'], at: [0, 1] },
        { name: 'AccountEvent', isAbstract: true, members: ['+ type', '+ amount'], at: [1, 1] },
      ],
      links: [
        { from: 'CommandHandler', to: 'EventStore', kind: 'uses' },
        { from: 'CommandHandler', to: 'Account', kind: 'creates' },
        { from: 'EventStore', to: 'AccountEvent', kind: 'holds' },
        { from: 'Account', to: 'AccountEvent', kind: 'uses' },
      ],
    },
    participants: [
      { name: 'CommandHandler', role: 'Loads the state, checks the rules and appends new events.' },
      { name: 'EventStore', role: 'Keeps events in order and only allows appending.' },
      { name: 'Account', role: 'Rebuilds its state by applying events.' },
      { name: 'AccountEvent', role: 'Records one fact that has already happened.' },
    ],
    pseudocode: `withdraw(accountId, amount)
  events = store.load(accountId)
  account = replay events
  reject if account.balance < amount
  store.append(accountId, Withdrawn(amount), expectedVersion = events.length)`,
    steps: [
      'Name the events in past tense, in the words of the business.',
      'Write a function that applies one event to the state, without side effects.',
      'Append with an expected version, so that two writers cannot both succeed.',
      'Add snapshots only when replaying becomes measurably slow.',
    ],
    realWorld: 'A bank ledger, where a correction is a new entry and nothing is erased.',
    whenNotToUse: 'Only the latest value matters, or personal data must be easy to delete.',
    pros: [
      'The full history is available for audits and debugging.',
      'New views can be built from old events.',
    ],
    cons: [
      'Old event formats must stay readable for ever.',
      'Most queries need a separate read model.',
    ],
    pitfalls: [
      'Repeating side effects, such as sending mail, during a replay.',
      'Storing personal data in events with no plan for deleting it.',
    ],
    misuse: [
      {
        name: 'Events that only say "updated"',
        symptom: 'The log is full of CustomerUpdated events that carry the whole record.',
        instead: 'Record why something changed, or keep a normal table with an audit log.',
      },
      {
        name: 'Event sourcing just to send messages',
        symptom: 'The only goal is to tell other services about changes.',
        instead: 'Keep the current state in a table and publish changes reliably from it.',
        better: 'architecture/outbox',
      },
    ],
    caseStudies: [
      {
        project: 'EventStoreDB (KurrentDB)',
        url: 'https://github.com/EventStore/EventStore',
        note: 'A database designed for storing streams of events.',
      },
      {
        project: 'Axon Framework',
        url: 'https://github.com/AxonIQ/AxonFramework',
        note: 'Supports event-sourced entities in Java applications.',
      },
    ],
    related: ['architecture/cqrs', 'architecture/outbox', 'patterns/memento', 'patterns/command'],
    typescript: `type AccountEvent = { type: 'deposited' | 'withdrawn'; amount: number };

const log: AccountEvent[] = [];

function balance(events: AccountEvent[]): number {
  return events.reduce(
    (sum, { type, amount }) => (type === 'deposited' ? sum + amount : sum - amount),
    0,
  );
}

function append(event: AccountEvent, expectedVersion: number): void {
  if (log.length !== expectedVersion) throw new Error('Someone else changed the account');
  log.push(event);
}

function withdraw(amount: number): void {
  const version = log.length;
  if (balance(log) < amount) throw new Error('Not enough money');
  append({ type: 'withdrawn', amount }, version);
}

append({ type: 'deposited', amount: 100 }, 0);
withdraw(30);
console.log('balance now:', balance(log));
console.log('balance after the first event:', balance(log.slice(0, 1)));
try {
  withdraw(500);
} catch (error) {
  console.log('rejected:', (error as Error).message);
}`,
  },
];
