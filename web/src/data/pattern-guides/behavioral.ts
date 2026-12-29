import type { PatternGuide } from '../../types/pattern-guide';

export const behavioralGuides: PatternGuide[] = [
  {
    slug: 'chain-of-responsibility',
    problem:
      'A request may need several checks or handlers, and the set changes. One long method that tries them all is hard to reorder, reuse or extend.',
    solution:
      'Put each check in its own handler and link the handlers. Each one deals with the request, passes it on, or stops the chain.',
    structure: {
      boxes: [
        { name: 'Client', at: [0, 0] },
        { name: 'Handler', isAbstract: true, members: ['- next', '+ handle(request)'], at: [1, 0] },
        { name: 'ConcreteHandler', members: ['+ handle(request)'], at: [1, 1] },
      ],
      links: [
        { from: 'Client', to: 'Handler', kind: 'uses' },
        { from: 'ConcreteHandler', to: 'Handler', kind: 'implements' },
        { from: 'ConcreteHandler', to: 'Handler', kind: 'uses' },
      ],
    },
    pseudocode: `class AuthHandler
  constructor(next)
  handle(request)
    if request has no valid token
      return "401"
    return next.handle(request)

chain = new AuthHandler(new RateLimitHandler(new AppHandler()))
chain.handle(request)`,
    steps: [
      'Define one handle method and decide what "not handled" looks like.',
      'Move each check into a handler that receives the next one.',
      'Build the chain in one place so the order is easy to see.',
      'Decide what happens when a request reaches the end unhandled.',
    ],
    misuse: [
      {
        name: 'Chain instead of a lookup',
        symptom: 'Exactly one handler matches and it is known from a key in the request.',
        instead: 'Use a map from key to handler. It is faster and shows all the cases at once.',
      },
      {
        name: 'Silent end of the chain',
        symptom: 'Requests that no handler wants disappear without an error.',
        instead: 'Finish the chain with a handler that rejects or logs whatever arrives.',
      },
    ],
    caseStudies: [
      {
        project: 'Express router',
        url: 'https://github.com/pillarjs/router/blob/master/index.js',
        note: 'Each middleware receives next and decides whether the request continues.',
      },
    ],
  },
  {
    slug: 'command',
    problem:
      'Buttons, shortcuts and scripts trigger the same actions, and you need undo, queues or a log. Direct method calls leave nothing to store or reverse.',
    solution:
      'Turn each action into an object with execute(), and undo() when needed. Whatever triggers it only holds the object, so actions can be stored, queued and reversed.',
    structure: {
      boxes: [
        { name: 'Invoker', members: ['- history', '+ run(command)'], at: [0, 0] },
        { name: 'Command', isAbstract: true, members: ['+ execute()', '+ undo()'], at: [1, 0] },
        { name: 'ConcreteCommand', members: ['+ execute()', '+ undo()'], at: [1, 1] },
        { name: 'Receiver', members: ['+ action()'], at: [2, 1] },
      ],
      links: [
        { from: 'Invoker', to: 'Command', kind: 'holds' },
        { from: 'ConcreteCommand', to: 'Command', kind: 'implements' },
        { from: 'ConcreteCommand', to: 'Receiver', kind: 'uses' },
      ],
    },
    pseudocode: `class InsertText implements Command
  constructor(document, position, text)
  execute() document.insert(position, text)
  undo()    document.remove(position, text.length)

class Editor
  history = []
  run(command)
    command.execute()
    history.push(command)
  undo()
    history.pop().undo()`,
    steps: [
      'Define a command interface with execute(), plus undo() if you need it.',
      'Write one command per action and store everything it needs as plain values.',
      'Let buttons, queues and shortcuts hold commands instead of calling the receiver.',
      'Keep executed commands in a bounded history to support undo.',
    ],
    misuse: [
      {
        name: 'Command for every call',
        symptom: 'Commands are created and executed on the next line and never stored.',
        instead: 'Call the method, or pass a function when only a callback is needed.',
      },
      {
        name: 'Undo by guessing',
        symptom: 'undo() recalculates the old value and is wrong after other changes.',
        instead: 'Save the previous state while executing, with a Memento if it is large.',
        better: 'patterns/memento',
      },
    ],
    caseStudies: [
      {
        project: 'VS Code: undo/redo service',
        url: 'https://github.com/microsoft/vscode/blob/main/src/vs/platform/undoRedo/common/undoRedoService.ts',
        note: 'Stores undo elements per file and runs them backwards or forwards.',
      },
    ],
  },
  {
    slug: 'interpreter',
    problem:
      'Users need to write small rules, such as filters or formulas. Hard-coding each rule means a release for every change.',
    solution:
      'Represent each grammar rule as a class with an interpret method. A parsed rule becomes a tree of these objects, and evaluating the root evaluates the rule.',
    structure: {
      boxes: [
        { name: 'Client', at: [0, 0] },
        { name: 'AbstractExpression', isAbstract: true, members: ['+ interpret(context)'], at: [1, 0] },
        { name: 'TerminalExpression', members: ['+ interpret(context)'], at: [0, 1] },
        { name: 'NonterminalExpression', members: ['- children', '+ interpret(context)'], at: [2, 1] },
      ],
      links: [
        { from: 'Client', to: 'AbstractExpression', kind: 'uses' },
        { from: 'TerminalExpression', to: 'AbstractExpression', kind: 'implements' },
        { from: 'NonterminalExpression', to: 'AbstractExpression', kind: 'implements' },
        { from: 'NonterminalExpression', to: 'AbstractExpression', kind: 'holds' },
      ],
    },
    pseudocode: `class Equals
  constructor(field, value)
  interpret(row) return row[field] == value

class And
  constructor(left, right)
  interpret(row) return left.interpret(row) and right.interpret(row)

rule = new And(new Equals("country", "FR"), new Equals("active", true))
rows.filter(row => rule.interpret(row))`,
    steps: [
      'Write the grammar down and keep it small.',
      'Create one class per rule: terminals for values, nonterminals for combinations.',
      'Parse the text into a tree in a separate step.',
      'Limit input length and nesting before evaluating text from users.',
    ],
    misuse: [
      {
        name: 'Home-made programming language',
        symptom: 'The grammar gains variables, loops and functions release after release.',
        instead: 'Embed an existing sandboxed language or use a parser generator.',
      },
      {
        name: 'Interpreter for fixed options',
        symptom: 'The rules only ever combine a few known settings.',
        instead: 'Offer a configuration object or a choice of strategies.',
        better: 'patterns/strategy',
      },
    ],
    caseStudies: [
      {
        project: 'OpenJDK: regular expressions',
        url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/regex/Pattern.java',
        note: 'Patterns are compiled into a graph of Node objects, each with its own match method.',
      },
    ],
  },
  {
    slug: 'iterator',
    problem:
      'Callers need to visit every element of a collection. If they rely on its internal layout, changing that layout breaks all of them.',
    solution:
      'Move the traversal into an iterator object that hands out one element at a time. Callers only ask for the next element and never see how the data is stored.',
    structure: {
      boxes: [
        { name: 'Aggregate', isAbstract: true, members: ['+ iterator()'], at: [0, 0] },
        { name: 'Iterator', isAbstract: true, members: ['+ next()'], at: [1, 0] },
        { name: 'ConcreteAggregate', members: ['+ iterator()'], at: [0, 1] },
        { name: 'ConcreteIterator', members: ['- position', '+ next()'], at: [1, 1] },
      ],
      links: [
        { from: 'Aggregate', to: 'Iterator', kind: 'creates' },
        { from: 'ConcreteAggregate', to: 'Aggregate', kind: 'implements' },
        { from: 'ConcreteIterator', to: 'Iterator', kind: 'implements' },
        { from: 'ConcreteAggregate', to: 'ConcreteIterator', kind: 'creates' },
      ],
    },
    pseudocode: `class TreeIterator
  stack = [root]
  next()
    if stack is empty: return done
    node = stack.pop()
    push node.children onto stack in reverse order
    return node.value

for value in tree
  print value`,
    steps: [
      "Implement your language's own iteration protocol so built-in loops work.",
      'Keep the current position in the iterator, not in the collection.',
      'Decide what happens when the collection changes during iteration.',
      'Release files or cursors when a caller stops early.',
    ],
    misuse: [
      {
        name: 'Custom protocol',
        symptom: 'Callers must use hasNext() and getNext() although the language has for-each loops.',
        instead: "Implement the language's iterator interface or write a generator function.",
      },
      {
        name: 'Iterator over a remote list',
        symptom: 'Each next() call makes its own network request.',
        instead: 'Fetch pages and iterate inside each page.',
      },
    ],
    caseStudies: [
      {
        project: 'Rust: Iterator trait',
        url: 'https://github.com/rust-lang/rust/blob/master/library/core/src/iter/traits/iterator.rs',
        note: 'Types supply next(), and the trait provides map, filter and many more on top.',
      },
      {
        project: 'OpenJDK: Collection',
        url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/Collection.java',
        note: 'Every collection returns an Iterator, which is what for-each loops use.',
      },
    ],
  },
  {
    slug: 'mediator',
    problem:
      'Many objects call each other directly, such as fields in a form. Each new object adds more connections, and none can be reused on its own.',
    solution:
      'Let the objects talk only to a mediator. It knows how they work together and decides who has to react to what.',
    structure: {
      boxes: [
        { name: 'Mediator', isAbstract: true, members: ['+ notify(sender, event)'], at: [0, 0] },
        { name: 'Colleague', members: ['- mediator'], at: [1, 0] },
        { name: 'ConcreteMediator', members: ['+ notify(sender, event)'], at: [0, 1] },
        { name: 'ConcreteColleague', at: [1, 1] },
      ],
      links: [
        { from: 'Colleague', to: 'Mediator', kind: 'uses' },
        { from: 'ConcreteMediator', to: 'Mediator', kind: 'implements' },
        { from: 'ConcreteColleague', to: 'Colleague', kind: 'implements' },
        { from: 'ConcreteMediator', to: 'ConcreteColleague', kind: 'holds' },
      ],
    },
    pseudocode: `class CheckoutForm
  notify(sender, event)
    if sender is countryField and event is "changed"
      taxField.update(countryField.value)
      shippingField.reload()

class CountryField
  constructor(mediator)
  onInput()
    mediator.notify(this, "changed")`,
    steps: [
      'Find a group of objects that know too much about each other.',
      'Define how they report events to the mediator.',
      'Move the "when this changes, do that" logic into the mediator.',
      'Remove the direct references between the colleagues.',
    ],
    misuse: [
      {
        name: 'God mediator',
        symptom: 'One mediator coordinates the whole application and every change touches it.',
        instead: 'Use one mediator per screen or workflow.',
      },
      {
        name: 'Mediator with nothing to decide',
        symptom: 'It only forwards every event to every listener.',
        instead: 'Use Observer, which is made for broadcasting.',
        better: 'patterns/observer',
      },
    ],
    caseStudies: [
      {
        project: 'MediatR',
        url: 'https://github.com/LuckyPennySoftware/MediatR/blob/main/src/MediatR/Mediator.cs',
        note: 'Senders pass a request to the mediator, which finds and calls the matching handler.',
      },
    ],
  },
  {
    slug: 'memento',
    problem:
      'You need to restore an object to an earlier state, but exposing all its fields so others can save them breaks encapsulation.',
    solution:
      'Let the object produce a snapshot of its own state. Others can keep the snapshot and hand it back, but cannot look inside or change it.',
    structure: {
      boxes: [
        { name: 'Originator', members: ['- state', '+ save()', '+ restore(m)'], at: [0, 0] },
        { name: 'Memento', members: ['- state'], at: [1, 0] },
        { name: 'Caretaker', members: ['- history'], at: [2, 0] },
      ],
      links: [
        { from: 'Originator', to: 'Memento', kind: 'creates' },
        { from: 'Caretaker', to: 'Memento', kind: 'holds' },
      ],
    },
    pseudocode: `class Editor
  save()
    return new Snapshot(copy of text, cursor)
  restore(snapshot)
    text = snapshot.text
    cursor = snapshot.cursor

history.push(editor.save())
editor.type("hello")
editor.restore(history.pop())`,
    steps: [
      'Decide which fields make up the state that must be restored.',
      'Create an immutable snapshot type that only the originator can read.',
      'Add save() and restore() to the originator.',
      'Limit how many snapshots the caretaker keeps.',
    ],
    misuse: [
      {
        name: 'Snapshot per keystroke',
        symptom: 'Memory use grows with document size multiplied by history length.',
        instead: 'Store the changes as commands and take a full snapshot only now and then.',
        better: 'patterns/command',
      },
      {
        name: 'Snapshot as a file format',
        symptom: 'Old snapshots are stored for months and fail to load after a release.',
        instead: 'Use a versioned save format. Mementos are for short-lived, in-memory history.',
      },
    ],
    caseStudies: [
      {
        project: 'ProseMirror: EditorState',
        url: 'https://github.com/ProseMirror/prosemirror-state/blob/master/src/state.ts',
        note: 'Editor state is immutable, so keeping an old state object is enough to return to it.',
      },
    ],
  },
  {
    slug: 'observer',
    problem:
      'When one object changes, others must react, and the list of others changes over time. Calling each one directly ties the source to all of them.',
    solution:
      'Let interested objects subscribe. The source keeps a list of subscribers and notifies each one, without knowing what they do with the news.',
    structure: {
      boxes: [
        { name: 'Subject', members: ['- observers', '+ subscribe()', '+ notify()'], at: [0, 0] },
        { name: 'Observer', isAbstract: true, members: ['+ update(event)'], at: [1, 0] },
        { name: 'ConcreteObserver', members: ['+ update(event)'], at: [1, 1] },
      ],
      links: [
        { from: 'Subject', to: 'Observer', kind: 'holds' },
        { from: 'ConcreteObserver', to: 'Observer', kind: 'implements' },
      ],
    },
    pseudocode: `class Stock
  observers = set()
  subscribe(observer)
    observers.add(observer)
    return () => observers.remove(observer)
  setPrice(price)
    for observer in copy of observers
      observer.update(price)

stop = stock.subscribe(chart)
stock.setPrice(42)
stop()`,
    steps: [
      'Decide what an event contains, so observers need not call back for details.',
      'Add subscribe to the subject and return a way to unsubscribe.',
      'Notify a copy of the list, so observers can leave while being notified.',
      'Decide what happens when one observer throws.',
    ],
    misuse: [
      {
        name: 'Events for required steps',
        symptom: 'An order is only correct if a certain listener ran, but nothing in the code says so.',
        instead: 'Call required steps directly and keep events for optional reactions.',
      },
      {
        name: 'Listener spaghetti',
        symptom: 'Listeners trigger further events, and nobody can follow what happens after a click.',
        instead: 'Coordinate the workflow in one place with a Mediator.',
        better: 'patterns/mediator',
      },
    ],
    caseStudies: [
      {
        project: 'Node.js: EventEmitter',
        url: 'https://github.com/nodejs/node/blob/main/lib/events.js',
        note: 'Listeners register by event name, and emit() calls them in order.',
      },
      {
        project: 'Django signals',
        url: 'https://github.com/django/django/blob/main/django/dispatch/dispatcher.py',
        note: 'Receivers connect to a Signal and are called when send() runs.',
      },
    ],
  },
  {
    slug: 'state',
    problem:
      'An object behaves differently depending on its status, and every method starts with the same large conditional. Adding a status means editing all of them.',
    solution:
      'Create one class per status with the behaviour for that status. The object delegates to its current state, and states decide which state comes next.',
    structure: {
      boxes: [
        { name: 'Context', members: ['- state', '+ request()'], at: [0, 0] },
        { name: 'State', isAbstract: true, members: ['+ handle(context)'], at: [1, 0] },
        { name: 'ConcreteState', members: ['+ handle(context)'], at: [1, 1] },
      ],
      links: [
        { from: 'Context', to: 'State', kind: 'holds' },
        { from: 'ConcreteState', to: 'State', kind: 'implements' },
        { from: 'ConcreteState', to: 'Context', kind: 'uses' },
      ],
    },
    pseudocode: `class Draft
  publish(document) document.state = new InReview()

class InReview
  publish(document)
    if document.reviewer approves
      document.state = new Published()

class Document
  state = new Draft()
  publish() state.publish(this)`,
    steps: [
      'Draw the states and the allowed transitions.',
      'Create a state interface with the operations that depend on the status.',
      'Write one class per state and move the matching branch of each conditional into it.',
      'Reject operations that are not allowed in a state with a clear error.',
    ],
    misuse: [
      {
        name: 'Classes for a flag',
        symptom: 'Two state classes replace one readable if statement.',
        instead: 'Keep the boolean or enum until several methods branch on it.',
      },
      {
        name: 'States that never change',
        symptom: 'The behaviour is chosen once from outside and no state switches to another.',
        instead: 'That is Strategy: the caller picks an algorithm, and it does not move on by itself.',
        better: 'patterns/strategy',
      },
    ],
    caseStudies: [
      {
        project: 'XState: StateMachine',
        url: 'https://github.com/statelyai/xstate/blob/main/packages/core/src/StateMachine.ts',
        note: 'A related approach: states and transitions are data, and the machine computes the next state.',
      },
    ],
  },
  {
    slug: 'strategy',
    problem:
      'A task can be done in several ways, such as different shipping prices. All variants sit in one conditional that grows with every new option.',
    solution:
      'Put each variant behind the same interface. The class that needs the result receives a variant and calls it without knowing which one it is.',
    structure: {
      boxes: [
        { name: 'Context', members: ['- strategy', '+ execute()'], at: [0, 0] },
        { name: 'Strategy', isAbstract: true, members: ['+ calculate(data)'], at: [1, 0] },
        { name: 'ConcreteStrategy', members: ['+ calculate(data)'], at: [1, 1] },
      ],
      links: [
        { from: 'Context', to: 'Strategy', kind: 'holds' },
        { from: 'ConcreteStrategy', to: 'Strategy', kind: 'implements' },
      ],
    },
    pseudocode: `interface ShippingCost
  calculate(order)

class Checkout
  constructor(shippingCost: ShippingCost)
  total(order)
    return order.subtotal + shippingCost.calculate(order)

new Checkout(new FlatRate(5)).total(order)
new Checkout(new ByWeight(2)).total(order)`,
    steps: [
      'Find the part of the algorithm that varies.',
      'Define an interface with everything the variants need as parameters.',
      'Move each branch into its own strategy.',
      'Choose the strategy in one place, such as a map from option to strategy.',
    ],
    misuse: [
      {
        name: 'Interface around a one-line function',
        symptom: 'Each strategy class has one method and no fields.',
        instead: 'Pass a function if the language supports it. It is the same pattern with less code.',
      },
      {
        name: 'Strategy that knows what comes next',
        symptom: 'Strategies replace themselves in the context when something happens.',
        instead: 'Use State, which makes the transitions part of the design.',
        better: 'patterns/state',
      },
    ],
    caseStudies: [
      {
        project: 'Passport',
        url: 'https://github.com/jaredhanson/passport/blob/master/lib/authenticator.js',
        note: 'Each login method is a strategy registered with passport.use().',
      },
      {
        project: 'OpenJDK: Comparator',
        url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/Comparator.java',
        note: 'Sorting code receives the comparison rule as an object.',
      },
    ],
  },
  {
    slug: 'template-method',
    problem:
      'Several classes run the same sequence of steps but differ in a few of them. The sequence is copied, so a fix has to be made everywhere.',
    solution:
      'Write the sequence once in a base class and call overridable methods for the steps that differ. Subclasses fill in the steps but cannot change the order.',
    structure: {
      boxes: [
        { name: 'AbstractClass', isAbstract: true, members: ['+ run()', '# readData()', '# writeData()'], at: [0, 0] },
        { name: 'ConcreteClass', members: ['# readData()', '# writeData()'], at: [0, 1] },
      ],
      links: [{ from: 'ConcreteClass', to: 'AbstractClass', kind: 'implements' }],
    },
    pseudocode: `abstract class Importer
  final run(file)
    rows = readData(file)
    validate(rows)
    writeData(rows)

  abstract readData(file)
  abstract writeData(rows)

class CsvImporter extends Importer
  readData(file) return parseCsv(file)
  writeData(rows) database.insert(rows)`,
    steps: [
      'Line up the similar methods and mark which steps are the same.',
      'Move the shared sequence into the base class and prevent overriding it.',
      'Declare the differing steps as abstract, and optional ones as empty hooks.',
      'Keep the number of hooks small and name them after their step.',
    ],
    misuse: [
      {
        name: 'Inheritance for one step',
        symptom: 'Subclasses override a single method, and you want to swap it at run time.',
        instead: 'Pass the step in as a Strategy.',
        better: 'patterns/strategy',
      },
      {
        name: 'Hook maze',
        symptom: 'Understanding one subclass means jumping between the base class and ten hooks.',
        instead: 'Split the workflow into smaller parts and compose them.',
      },
    ],
    caseStudies: [
      {
        project: 'CPython: unittest.TestCase',
        url: 'https://github.com/python/cpython/blob/main/Lib/unittest/case.py',
        note: 'run() fixes the order, and tests fill in setUp, the test method and tearDown.',
      },
    ],
  },
  {
    slug: 'visitor',
    problem:
      'You keep adding operations to a stable set of node types, such as printing, checking and exporting. Each one adds a method to every class.',
    solution:
      'Put each operation in its own visitor with one method per node type. Nodes only accept a visitor and call the method that matches their type.',
    structure: {
      boxes: [
        { name: 'Element', isAbstract: true, members: ['+ accept(visitor)'], at: [0, 0] },
        { name: 'Visitor', isAbstract: true, members: ['+ visitFile()', '+ visitFolder()'], at: [1, 0] },
        { name: 'ConcreteElement', members: ['+ accept(visitor)'], at: [0, 1] },
        { name: 'ConcreteVisitor', members: ['+ visitFile()', '+ visitFolder()'], at: [1, 1] },
      ],
      links: [
        { from: 'Element', to: 'Visitor', kind: 'uses' },
        { from: 'ConcreteElement', to: 'Element', kind: 'implements' },
        { from: 'ConcreteVisitor', to: 'Visitor', kind: 'implements' },
      ],
    },
    pseudocode: `class File
  accept(visitor) return visitor.visitFile(this)

class Folder
  accept(visitor) return visitor.visitFolder(this)

class SizeVisitor
  visitFile(file)     return file.bytes
  visitFolder(folder) return sum of child.accept(this) for child in folder

root.accept(new SizeVisitor())`,
    steps: [
      'Confirm that node types rarely change while operations often do.',
      'Declare a visitor interface with one method per node type.',
      'Add accept(visitor) to every node and call the matching method.',
      'Write one visitor per operation and decide who walks into child nodes.',
    ],
    misuse: [
      {
        name: 'Visitor where matching exists',
        symptom: 'The language has exhaustive pattern matching, yet the code uses accept and visit methods.',
        instead: 'Match on a closed set of types. The compiler then reports missing cases.',
      },
      {
        name: 'Visitor for one operation',
        symptom: 'There is a single visitor and no second one in sight.',
        instead: 'Put a method on the node types, as in Composite.',
        better: 'patterns/composite',
      },
    ],
    caseStudies: [
      {
        project: 'CPython: ast.NodeVisitor',
        url: 'https://github.com/python/cpython/blob/main/Lib/ast.py',
        note: 'Subclasses define visit_ methods named after the syntax node types they care about.',
      },
      {
        project: 'Go: ast.Walk',
        url: 'https://github.com/golang/go/blob/master/src/go/ast/walk.go',
        note: 'Walks a syntax tree and calls a Visitor for each node.',
      },
    ],
  },
];
