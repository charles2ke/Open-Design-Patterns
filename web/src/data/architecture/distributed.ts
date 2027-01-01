import type { ArchitecturePattern } from '../../types/architecture-pattern';

export const distributedPatterns: ArchitecturePattern[] = [
  {
    slug: 'saga',
    name: 'Saga',
    category: 'Data and consistency',
    intent: 'Run a business transaction across services as local steps, each with an action that undoes it.',
    useWhen: 'One business operation changes data owned by several services.',
    flow: [
      'The first service completes its local transaction',
      'The next step starts',
      'A step fails',
      'The completed steps are compensated in reverse order',
    ],
    problem:
      'A booking needs a flight, a hotel and a payment, each in its own database. No single transaction covers all three, so a failure halfway leaves the booking half done.',
    solution:
      'Commit each step on its own and define a compensation for it, such as cancelling the hotel. When a step fails, run the compensations of the steps already done.',
    structure: {
      boxes: [
        { name: 'SagaOrchestrator', members: ['- completed', '+ run()'], at: [0, 0] },
        { name: 'SagaStep', isAbstract: true, members: ['+ execute()', '+ compensate()'], at: [1, 0] },
        { name: 'BookHotel', members: ['+ execute()', '+ compensate()'], at: [0, 1] },
        { name: 'TakePayment', members: ['+ execute()', '+ compensate()'], at: [1, 1] },
      ],
      links: [
        { from: 'SagaOrchestrator', to: 'SagaStep', kind: 'holds' },
        { from: 'BookHotel', to: 'SagaStep', kind: 'implements' },
        { from: 'TakePayment', to: 'SagaStep', kind: 'implements' },
      ],
    },
    participants: [
      { name: 'SagaOrchestrator', role: 'Runs the steps in order and remembers which ones finished.' },
      { name: 'SagaStep', role: 'Pairs an action with the action that undoes it.' },
      { name: 'BookHotel', role: 'A local transaction in the hotel service.' },
      { name: 'TakePayment', role: 'A local transaction in the payment service.' },
    ],
    pseudocode: `run(steps)
  completed = []
  for step in steps
    try
      step.execute()
      completed.push(step)
    catch
      for done in reverse(completed)
        done.compensate()     // retried until it succeeds
      return failed
  return succeeded`,
    steps: [
      'List the steps and write the compensation for each one before anything else.',
      'Order the steps so that those which cannot be undone come last.',
      'Make every action and compensation safe to run twice.',
      'Save progress after each step, so that a restart can continue.',
    ],
    realWorld: 'A travel site that cancels the hotel when the flight can no longer be booked.',
    whenNotToUse: 'All the data lives in one database, where an ordinary transaction does the job.',
    pros: [
      'No locks are held across services.',
      'Each service keeps control of its own data.',
    ],
    cons: [
      'Other users can see the intermediate states.',
      'Every step needs a compensation, and that needs testing too.',
    ],
    pitfalls: [
      'Treating a failed compensation as finished instead of retrying it.',
      'Keeping saga progress only in memory.',
    ],
    misuse: [
      {
        name: 'A saga inside one database',
        symptom: 'All steps write to the same database, but failures are undone by hand.',
        instead: 'Use one database transaction and let it roll back.',
      },
      {
        name: 'Services split too finely',
        symptom: 'Almost every request needs a saga because no service can finish anything alone.',
        instead: 'Merge the services that always change together.',
        better: 'architecture/layered',
      },
    ],
    caseStudies: [
      {
        project: 'Temporal: saga sample',
        url: 'https://github.com/temporalio/samples-typescript/blob/main/saga/src/workflows.ts',
        note: 'Adds a compensation for each step and runs them when a later step throws.',
      },
    ],
    related: ['architecture/outbox', 'patterns/command', 'patterns/mediator'],
    typescript: `interface SagaStep {
  name: string;
  execute(): void;
  compensate(): void;
}

function step(name: string, fails = false): SagaStep {
  return {
    name,
    execute() {
      if (fails) throw new Error(\`\${name} failed\`);
      console.log(\`done: \${name}\`);
    },
    compensate() { console.log(\`undone: \${name}\`); },
  };
}

function runSaga(steps: SagaStep[]): boolean {
  const completed: SagaStep[] = [];
  for (const current of steps) {
    try {
      current.execute();
      completed.push(current);
    } catch (error) {
      console.log((error as Error).message);
      completed.reverse().forEach((done) => done.compensate());
      return false;
    }
  }
  return true;
}

console.log('booked:', runSaga([step('hotel'), step('flight'), step('payment', true)]));
console.log('booked:', runSaga([step('hotel'), step('flight'), step('payment')]));`,
  },
  {
    slug: 'outbox',
    name: 'Transactional Outbox',
    category: 'Data and consistency',
    intent: 'Save outgoing messages in the same transaction as the data, and send them afterwards.',
    useWhen: 'A service must change its database and tell other services about it.',
    flow: [
      'One transaction saves the data and the message',
      'A relay reads the unsent messages',
      'The relay publishes them to the broker',
      'Each sent message is marked',
    ],
    problem:
      'A service saves an order and then publishes an event. If it crashes in between, the order exists but nobody hears about it. Publishing first has the opposite problem.',
    solution:
      'Write the event into an outbox table in the transaction that saves the order. A separate relay publishes the rows and retries until the broker accepts them.',
    structure: {
      boxes: [
        { name: 'OrderService', members: ['+ place(order)'], at: [0, 0] },
        { name: 'Database', members: ['- orders', '- outbox'], at: [1, 0] },
        { name: 'OutboxRelay', members: ['+ publishPending()'], at: [1, 1] },
        { name: 'MessageBroker', members: ['+ publish(message)'], at: [0, 1] },
      ],
      links: [
        { from: 'OrderService', to: 'Database', kind: 'uses' },
        { from: 'OutboxRelay', to: 'Database', kind: 'uses' },
        { from: 'OutboxRelay', to: 'MessageBroker', kind: 'uses' },
      ],
    },
    participants: [
      { name: 'OrderService', role: 'Writes the order and the message in one transaction.' },
      { name: 'Database', role: 'Guarantees that both rows are saved, or neither.' },
      { name: 'OutboxRelay', role: 'Publishes unsent rows and marks them as sent.' },
      { name: 'MessageBroker', role: 'Delivers messages to the other services.' },
    ],
    pseudocode: `place(order)
  transaction
    insert order into orders
    insert OrderPlaced(id, order) into outbox

publishPending()
  for row in outbox where sent is false, oldest first
    broker.publish(row)
    mark row as sent     // a crash before this line sends the row twice`,
    steps: [
      'Add an outbox table with an id, a payload and a sent time.',
      'Insert the message in the transaction that changes the data.',
      'Publish the rows from a background job or by reading the database log.',
      'Let consumers ignore ids they have already handled.',
    ],
    realWorld: 'An order service that must notify the warehouse exactly when an order is stored.',
    whenNotToUse: 'Losing a message now and then is acceptable, as with usage statistics.',
    pros: [
      'No message is lost when the service or the broker crashes.',
      'It needs no transaction that spans database and broker.',
    ],
    cons: [
      'Messages arrive slightly later.',
      'The table and the relay need cleaning up and monitoring.',
    ],
    pitfalls: [
      'Assuming that each message arrives exactly once.',
      'Never deleting sent rows, so that the table slows everything down.',
    ],
    misuse: [
      {
        name: 'Outbox without a second system',
        symptom: 'The only reader of the messages is the service that wrote them.',
        instead: 'Notify the other objects in the process directly.',
        better: 'patterns/observer',
      },
      {
        name: 'Outbox as a permanent history',
        symptom: 'Reports query years of outbox rows.',
        instead: 'If the history itself matters, make it the source of truth.',
        better: 'architecture/event-sourcing',
      },
    ],
    caseStudies: [
      {
        project: 'Debezium: outbox event router',
        url: 'https://github.com/debezium/debezium/blob/v3.0.0.Final/debezium-core/src/main/java/io/debezium/transforms/outbox/EventRouterDelegate.java',
        note: 'Reads outbox rows from the database log and routes them to message topics.',
      },
    ],
    related: ['architecture/saga', 'architecture/event-sourcing', 'patterns/observer'],
    typescript: `interface Message { id: number; text: string; sent: boolean }

const database = { orders: [] as string[], outbox: [] as Message[] };

function placeOrder(order: string): void {
  // A real service runs both inserts in one database transaction.
  database.orders.push(order);
  database.outbox.push({ id: database.outbox.length + 1, text: \`placed \${order}\`, sent: false });
}

let brokerIsUp = false;
const handled = new Set<number>();

function publish(message: Message): void {
  if (!brokerIsUp) throw new Error('broker is down');
  if (handled.has(message.id)) return; // the consumer ignores repeats
  handled.add(message.id);
  console.log('warehouse received:', message.text);
}

function publishPending(): void {
  for (const message of database.outbox.filter(({ sent }) => !sent)) {
    try {
      publish(message);
      message.sent = true;
    } catch (error) {
      console.log('will retry:', (error as Error).message);
      return;
    }
  }
}

placeOrder('book');
placeOrder('lamp');
publishPending();
brokerIsUp = true;
publishPending();
console.log('unsent messages:', database.outbox.filter(({ sent }) => !sent).length);`,
  },
  {
    slug: 'circuit-breaker',
    name: 'Circuit Breaker',
    category: 'Resilience',
    intent: 'Stop calling a failing service for a while, so that both sides can recover.',
    useWhen: 'A remote dependency can fail or hang for longer than a single request.',
    flow: [
      'Calls pass while the circuit is closed',
      'Too many failures open the circuit',
      'Calls fail at once while it is open',
      'After a pause, one trial call decides what happens next',
    ],
    problem:
      'A slow dependency makes every caller wait for a timeout. Waiting requests use up threads, retries add load, and a single failure spreads through the system.',
    solution:
      'Wrap the call in an object that counts failures. After too many, it rejects calls immediately. After a pause it lets one through to test whether the service is back.',
    structure: {
      boxes: [
        { name: 'Client', at: [0, 0] },
        {
          name: 'CircuitBreaker',
          members: ['- state', '- failures', '+ call(action)'],
          at: [1, 0],
        },
        { name: 'RemoteService', members: ['+ request()'], at: [2, 0] },
      ],
      links: [
        { from: 'Client', to: 'CircuitBreaker', kind: 'uses' },
        { from: 'CircuitBreaker', to: 'RemoteService', kind: 'uses' },
      ],
    },
    participants: [
      { name: 'Client', role: 'Calls through the breaker and handles a rejected call.' },
      { name: 'CircuitBreaker', role: 'Counts failures and is closed, open or half-open.' },
      { name: 'RemoteService', role: 'Is the dependency that may fail.' },
    ],
    pseudocode: `call(action)
  if state is open
    if the pause is not over: reject at once
    state = half-open
  try
    result = action()
    state = closed; failures = 0
    return result
  catch
    failures += 1
    if state is half-open or failures >= limit
      state = open; openedAt = now
    rethrow`,
    steps: [
      'Give the remote call a timeout first, because a breaker cannot count calls that never end.',
      'Decide which errors count. A "not found" reply is not an outage.',
      'Choose the failure limit and the pause, using measured traffic.',
      'Define what users see while the circuit is open, and log every state change.',
    ],
    realWorld: 'A shop that hides product recommendations while the recommendation service is down.',
    whenNotToUse: 'The call stays inside the process, or there is nothing useful to do without it.',
    pros: [
      'Callers fail fast instead of waiting.',
      'The failing service gets time to recover.',
    ],
    cons: [
      'Limits need tuning with real traffic.',
      'Some calls are rejected although they would have worked.',
    ],
    pitfalls: [
      'Sharing one breaker between unrelated services.',
      'Counting errors caused by the caller, such as invalid input.',
    ],
    misuse: [
      {
        name: 'A breaker instead of a timeout',
        symptom: 'Requests hang although a breaker is installed, because no call ever fails.',
        instead: 'Set a timeout first, then add the breaker around it.',
      },
      {
        name: 'A breaker to limit load',
        symptom: 'The dependency is healthy, but one feature uses all the connections.',
        instead: 'Limit how many calls each feature may make at once.',
        better: 'architecture/bulkhead',
      },
    ],
    caseStudies: [
      {
        project: 'Polly: circuit breaker strategy',
        url: 'https://github.com/App-vNext/Polly/blob/main/src/Polly.Core/CircuitBreaker/CircuitBreakerResilienceStrategy.cs',
        note: 'Wraps a .NET callback and reports each outcome to a state controller.',
      },
      {
        project: 'Resilience4j: CircuitBreaker',
        url: 'https://github.com/resilience4j/resilience4j/blob/master/resilience4j-circuitbreaker/src/main/java/io/github/resilience4j/circuitbreaker/CircuitBreaker.java',
        note: 'The Java interface documents the closed, open and half-open states.',
      },
    ],
    related: ['architecture/bulkhead', 'patterns/proxy', 'patterns/state'],
    typescript: `class CircuitBreaker {
  private failures = 0;
  private openedAt: number | null = null;
  private limit: number;
  private pauseMs: number;
  private now: () => number;

  constructor(limit: number, pauseMs: number, now: () => number) {
    this.limit = limit;
    this.pauseMs = pauseMs;
    this.now = now;
  }

  call<T>(action: () => T): T {
    const isTrial = this.openedAt !== null;
    if (this.openedAt !== null && this.now() - this.openedAt < this.pauseMs) {
      throw new Error('circuit is open, not calling');
    }
    try {
      const result = action();
      this.failures = 0;
      this.openedAt = null;
      return result;
    } catch (error) {
      this.failures += 1;
      if (isTrial || this.failures >= this.limit) this.openedAt = this.now();
      throw error;
    }
  }
}

let time = 0;
let serviceIsUp = false;
const breaker = new CircuitBreaker(2, 1000, () => time);

function request(): void {
  try {
    console.log(time, breaker.call(() => {
      if (!serviceIsUp) throw new Error('service failed');
      return 'ok';
    }));
  } catch (error) {
    console.log(time, (error as Error).message);
  }
}

request();
request();
request();
serviceIsUp = true;
time = 1500;
request();`,
  },
  {
    slug: 'bulkhead',
    name: 'Bulkhead',
    category: 'Resilience',
    intent: 'Give each part of a system its own limited resources, so that one failure cannot use them all.',
    useWhen: 'Several features share threads, connections or memory, and some matter more than others.',
    flow: [
      'A call asks its compartment for a slot',
      'It runs when a slot is free',
      'It is rejected or queued when the compartment is full',
      'The slot is returned, even after an error',
    ],
    problem:
      'Reports and checkout share one connection pool. When reports become slow they hold every connection, and checkout stops although nothing in it is broken.',
    solution:
      'Divide the resources into compartments with fixed limits, like the watertight sections of a ship. A full compartment rejects its own calls, and the others carry on.',
    structure: {
      boxes: [
        { name: 'Checkout', at: [0, 0] },
        { name: 'CheckoutBulkhead', members: ['- slots', '+ run(task)'], at: [1, 0] },
        { name: 'Reports', at: [0, 1] },
        { name: 'ReportBulkhead', members: ['- slots', '+ run(task)'], at: [1, 1] },
        { name: 'Database', at: [2, 0] },
      ],
      links: [
        { from: 'Checkout', to: 'CheckoutBulkhead', kind: 'uses' },
        { from: 'Reports', to: 'ReportBulkhead', kind: 'uses' },
        { from: 'CheckoutBulkhead', to: 'Database', kind: 'uses' },
        { from: 'ReportBulkhead', to: 'Database', kind: 'uses' },
      ],
    },
    participants: [
      { name: 'Checkout', role: 'An important feature with slots reserved for it.' },
      { name: 'Reports', role: 'A less important feature that may be slowed down.' },
      { name: 'CheckoutBulkhead', role: 'Limits how many checkout calls run at once.' },
      { name: 'ReportBulkhead', role: 'Limits reports, so that they cannot starve checkout.' },
      { name: 'Database', role: 'The shared resource that needs protection.' },
    ],
    pseudocode: `run(task)
  if no slot is free: reject
  take a slot
  try
    return task()
  finally
    release the slot`,
    steps: [
      'Find the resources that several features share.',
      'Rank the features by what an outage of each would cost.',
      'Give each group its own pool or limit, together no larger than the shared resource.',
      'Measure rejected calls and adjust the limits.',
    ],
    realWorld: 'A bank that keeps separate connection pools for payments and for monthly statements.',
    whenNotToUse: 'The system has one kind of work, so there is nothing to keep apart.',
    pros: [
      'A slow feature only harms itself.',
      'The load on a dependency has a known upper limit.',
    ],
    cons: [
      'Reserved capacity can stand idle.',
      'Every limit has to be chosen and maintained.',
    ],
    pitfalls: [
      'Forgetting to release a slot when the task throws.',
      'Adding an unlimited queue in front, which only hides the overload.',
    ],
    misuse: [
      {
        name: 'A compartment for every endpoint',
        symptom: 'Fifty pools of two connections each, most of them idle.',
        instead: 'Group the features by importance. Two or three compartments are often enough.',
      },
      {
        name: 'A bulkhead around a dead service',
        symptom: 'All slots are filled with calls that wait for a service that is down.',
        instead: 'Stop calling it for a while. The two patterns work well together.',
        better: 'architecture/circuit-breaker',
      },
    ],
    caseStudies: [
      {
        project: 'Resilience4j: Bulkhead',
        url: 'https://github.com/resilience4j/resilience4j/blob/master/resilience4j-bulkhead/src/main/java/io/github/resilience4j/bulkhead/Bulkhead.java',
        note: 'Asks for permission before a call and releases it afterwards.',
      },
    ],
    related: ['architecture/circuit-breaker', 'patterns/proxy'],
    typescript: `class Bulkhead {
  private running = 0;
  private name: string;
  private limit: number;
  constructor(name: string, limit: number) {
    this.name = name;
    this.limit = limit;
  }

  /** Takes a slot and returns the function that gives it back. */
  enter(): () => void {
    if (this.running >= this.limit) throw new Error(\`\${this.name} is full\`);
    this.running += 1;
    return () => { this.running -= 1; };
  }
}

const reports = new Bulkhead('reports', 2);
const checkout = new Bulkhead('checkout', 2);

function start(bulkhead: Bulkhead, label: string): (() => void) | undefined {
  try {
    const leave = bulkhead.enter();
    console.log('started', label);
    return leave;
  } catch (error) {
    console.log('rejected', label, '-', (error as Error).message);
    return undefined;
  }
}

const finishFirst = start(reports, 'slow report 1');
start(reports, 'slow report 2');
start(reports, 'slow report 3');
start(checkout, 'checkout');
finishFirst?.();
start(reports, 'slow report 4');`,
  },
];
