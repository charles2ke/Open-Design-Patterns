import type { PatternGuide } from '../../types/pattern-guide';

export const structuralGuides: PatternGuide[] = [
  {
    slug: 'adapter',
    problem:
      'Your code expects one interface, but a library or older system offers a different one. Calling it directly spreads its names, units and errors through your code.',
    solution:
      'Write one class that implements the interface you want and translates each call to the class you have. The rest of your code never sees the foreign interface.',
    structure: {
      boxes: [
        { name: 'Client', at: [0, 0] },
        { name: 'Target', isAbstract: true, members: ['+ request()'], at: [1, 0] },
        { name: 'Adapter', members: ['+ request()'], at: [1, 1] },
        { name: 'Adaptee', members: ['+ specificRequest()'], at: [2, 1] },
      ],
      links: [
        { from: 'Client', to: 'Target', kind: 'uses' },
        { from: 'Adapter', to: 'Target', kind: 'implements' },
        { from: 'Adapter', to: 'Adaptee', kind: 'holds' },
      ],
    },
    pseudocode: `class PaymentAdapter implements PaymentGateway
  constructor(legacy)

  pay(amountInEuro)
    result = legacy.submit(amountInEuro * 100, "EUR")
    if result.code != 0
      fail PaymentRejected(result.text)
    return result.reference`,
    steps: [
      'Write the interface your code would like to have, using your own terms.',
      'Create an adapter that implements it and holds the foreign object.',
      'Translate parameters, results and errors in each method, and nothing else.',
      'Test the adapter against the real library, and the rest of the code against the interface.',
    ],
    misuse: [
      {
        name: 'Adapter between your own classes',
        symptom: 'Both interfaces are in the same codebase and change together.',
        instead: 'Rename or change one of them. An adapter is for code you cannot change.',
      },
      {
        name: 'Adapter that hides a whole subsystem',
        symptom: 'One adapter coordinates several libraries and offers a shorter workflow.',
        instead: 'That is a Facade. Name it so readers expect simplification, not translation.',
        better: 'patterns/facade',
      },
    ],
    caseStudies: [
      {
        project: 'OpenJDK: InputStreamReader',
        url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/io/InputStreamReader.java',
        note: 'Lets a byte InputStream be used where a character Reader is expected.',
      },
    ],
  },
  {
    slug: 'bridge',
    problem:
      'A class varies in two independent ways, such as shape and drawing engine. Inheritance needs a subclass for every combination, so the count multiplies.',
    solution:
      'Split the two dimensions into separate hierarchies. The abstraction holds a reference to an implementor and delegates the varying part to it.',
    structure: {
      boxes: [
        { name: 'Abstraction', members: ['+ operation()'], at: [0, 0] },
        { name: 'Implementor', isAbstract: true, members: ['+ primitive()'], at: [1, 0] },
        { name: 'RefinedAbstraction', members: ['+ operation()'], at: [0, 1] },
        { name: 'ConcreteImplementor', members: ['+ primitive()'], at: [1, 1] },
      ],
      links: [
        { from: 'Abstraction', to: 'Implementor', kind: 'holds' },
        { from: 'RefinedAbstraction', to: 'Abstraction', kind: 'implements' },
        { from: 'ConcreteImplementor', to: 'Implementor', kind: 'implements' },
      ],
    },
    pseudocode: `interface Renderer
  drawCircle(x, y, radius)

class Circle
  constructor(renderer, x, y, radius)
  draw()
    renderer.drawCircle(x, y, radius)

new Circle(svgRenderer, 5, 5, 10).draw()
new Circle(canvasRenderer, 5, 5, 10).draw()`,
    steps: [
      'Name the two dimensions that vary independently.',
      'Define an implementor interface with the small operations the abstraction needs.',
      'Give the abstraction an implementor through its constructor.',
      'Extend each hierarchy on its own and combine them at start-up.',
    ],
    misuse: [
      {
        name: 'Bridge with one implementor',
        symptom: 'The second hierarchy has had a single class since it was written.',
        instead: 'Keep one class. Extract the interface when a second implementation is needed.',
      },
      {
        name: 'Bridge for one swappable algorithm',
        symptom: 'The abstraction side never gets subclasses; only a behaviour is swapped.',
        instead: 'Use Strategy, which describes that intent more directly.',
        better: 'patterns/strategy',
      },
    ],
    caseStudies: [
      {
        project: 'SLF4J: Logger',
        url: 'https://github.com/qos-ch/slf4j/blob/master/slf4j-api/src/main/java/org/slf4j/Logger.java',
        note: 'Application code uses one logging API while the back end behind it is chosen separately.',
      },
    ],
  },
  {
    slug: 'composite',
    problem:
      'Data forms a tree, such as folders and files. Callers have to check whether each node is a single item or a container before doing anything with it.',
    solution:
      'Give leaves and containers the same interface. A container answers by asking its children and combining the results, so callers treat both the same way.',
    structure: {
      boxes: [
        { name: 'Client', at: [0, 0] },
        { name: 'Component', isAbstract: true, members: ['+ size()'], at: [1, 0] },
        { name: 'Leaf', members: ['+ size()'], at: [0, 1] },
        { name: 'Composite', members: ['- children', '+ size()', '+ add()'], at: [2, 1] },
      ],
      links: [
        { from: 'Client', to: 'Component', kind: 'uses' },
        { from: 'Leaf', to: 'Component', kind: 'implements' },
        { from: 'Composite', to: 'Component', kind: 'implements' },
        { from: 'Composite', to: 'Component', kind: 'holds' },
      ],
    },
    pseudocode: `interface Entry
  size()

class File implements Entry
  size() return bytes

class Folder implements Entry
  children = []
  size()
    return sum of child.size() for child in children`,
    steps: [
      'Check that the data really is a tree and that callers want to treat all nodes alike.',
      'Define an interface with only the operations that make sense for every node.',
      'Implement it directly in leaves, and by combining children in containers.',
      'Put add and remove on the container only, unless callers need them everywhere.',
    ],
    misuse: [
      {
        name: 'Leaf methods that throw',
        symptom: 'Leaves inherit add() and remove() and fail with "not supported".',
        instead: 'Declare child management on the container so the type system rules out the call.',
      },
      {
        name: 'Composite for a flat list',
        symptom: 'Containers never contain other containers.',
        instead: 'Use an ordinary collection and a loop.',
      },
    ],
    caseStudies: [
      {
        project: 'three.js: Object3D',
        url: 'https://github.com/mrdoob/three.js/blob/dev/src/core/Object3D.js',
        note: 'Every scene object can hold children, and traverse() walks the whole tree.',
      },
    ],
  },
  {
    slug: 'decorator',
    problem:
      'You want to add optional behaviour, such as buffering or compression, to some objects. A subclass for every combination quickly becomes unmanageable.',
    solution:
      'Wrap the object in another object with the same interface. The wrapper adds its behaviour and passes the call on, so wrappers can be stacked in any number.',
    structure: {
      boxes: [
        { name: 'Component', isAbstract: true, members: ['+ write()'], at: [1, 0] },
        { name: 'ConcreteComponent', members: ['+ write()'], at: [0, 1] },
        { name: 'Decorator', members: ['- wrapped', '+ write()'], at: [2, 1] },
      ],
      links: [
        { from: 'ConcreteComponent', to: 'Component', kind: 'implements' },
        { from: 'Decorator', to: 'Component', kind: 'implements' },
        { from: 'Decorator', to: 'Component', kind: 'holds' },
      ],
    },
    pseudocode: `interface Sink
  write(data)

class CompressingSink implements Sink
  constructor(wrapped: Sink)
  write(data)
    wrapped.write(compress(data))

sink = new EncryptingSink(new CompressingSink(new FileSink("log")))`,
    steps: [
      'Find the narrow interface that callers use.',
      'Write a wrapper that implements it, holds another object of the same interface and forwards every call.',
      'Add one behaviour per wrapper, before or after forwarding.',
      'Assemble the stack in one place and note where the order matters.',
    ],
    misuse: [
      {
        name: 'Fixed stack',
        symptom: 'The same wrappers are always applied in the same order at every call site.',
        instead: 'Put the behaviour in one class, or hide the assembly behind a factory function.',
      },
      {
        name: 'Decorator that controls access',
        symptom: 'The wrapper decides whether the call happens at all, or creates the wrapped object itself.',
        instead: 'That is a Proxy. Decorators add behaviour; proxies control access.',
        better: 'patterns/proxy',
      },
    ],
    caseStudies: [
      {
        project: 'Go: bufio.Reader',
        url: 'https://github.com/golang/go/blob/master/src/bufio/bufio.go',
        note: 'Wraps any io.Reader, adds buffering and is itself an io.Reader.',
      },
    ],
  },
  {
    slug: 'facade',
    problem:
      'A common task needs several classes called in the right order. Every caller repeats the sequence, and every caller breaks when the subsystem changes.',
    solution:
      'Offer one class with a few methods for the common tasks. It calls the subsystem in the right order, while the subsystem stays available for special needs.',
    structure: {
      boxes: [
        { name: 'Client', at: [1, 0] },
        { name: 'Facade', members: ['+ commonTask()'], at: [1, 1] },
        { name: 'Subsystem A', at: [0, 2] },
        { name: 'Subsystem B', at: [1, 2] },
        { name: 'Subsystem C', at: [2, 2] },
      ],
      links: [
        { from: 'Client', to: 'Facade', kind: 'uses' },
        { from: 'Facade', to: 'Subsystem A', kind: 'uses' },
        { from: 'Facade', to: 'Subsystem B', kind: 'uses' },
        { from: 'Facade', to: 'Subsystem C', kind: 'uses' },
      ],
    },
    pseudocode: `class VideoExport
  export(file, format)
    video = decoder.open(file)
    frames = scaler.fit(video, format)
    sound = audio.normalize(video)
    return muxer.write(frames, sound, format)`,
    steps: [
      'Collect the call sequences that clients repeat.',
      'Write one method per task, named after what the caller wants.',
      'Move the sequence into the facade and leave the rules in the subsystem.',
      'Switch the callers over, and keep direct access for the few that need more.',
    ],
    misuse: [
      {
        name: 'God facade',
        symptom: 'One facade covers unrelated areas and changes with every feature.',
        instead: 'Split it by the tasks its callers have in common.',
      },
      {
        name: 'Pass-through layer',
        symptom: 'Each method forwards to exactly one method with the same parameters.',
        instead: 'Remove it. A facade earns its place by simplifying something.',
      },
    ],
    caseStudies: [
      {
        project: 'Go: net/http package functions',
        url: 'https://github.com/golang/go/blob/master/src/net/http/client.go',
        note: 'http.Get hides client, request and transport setup behind one call.',
      },
    ],
  },
  {
    slug: 'flyweight',
    problem:
      'A program holds a very large number of similar objects, such as characters on a page. Most of their data is identical, yet each object stores its own copy.',
    solution:
      'Separate the repeated, unchanging data from the data that differs. Share one object per distinct repeated value and pass the differing data in with each call.',
    structure: {
      boxes: [
        { name: 'Client', members: ['- position'], at: [0, 0] },
        { name: 'FlyweightFactory', members: ['- cache', '+ get(key)'], at: [1, 0] },
        { name: 'Flyweight', members: ['- sharedState', '+ draw(position)'], at: [1, 1] },
      ],
      links: [
        { from: 'Client', to: 'FlyweightFactory', kind: 'uses' },
        { from: 'FlyweightFactory', to: 'Flyweight', kind: 'creates' },
        { from: 'Client', to: 'Flyweight', kind: 'uses' },
      ],
    },
    pseudocode: `class GlyphFactory
  cache = {}
  get(letter, font)
    key = letter + font
    if key not in cache
      cache[key] = new Glyph(letter, font)
    return cache[key]

for each character at position
  factory.get(character, font).draw(position)`,
    steps: [
      'Measure first: confirm that these objects dominate memory.',
      'Split the fields into shared (same for many) and individual (differs per use).',
      'Make the shared part immutable and pass the individual part as parameters.',
      'Hand out shared objects through a factory that caches them by key.',
    ],
    misuse: [
      {
        name: 'Sharing without measuring',
        symptom: 'A cache and factory exist for a few hundred small objects.',
        instead: 'Create plain objects. Come back to this pattern when a profiler shows the need.',
      },
      {
        name: 'Object pool called Flyweight',
        symptom: 'Objects are borrowed, changed and returned.',
        instead: 'That is an object pool. Flyweights are immutable and used by many callers at once.',
      },
    ],
    caseStudies: [
      {
        project: 'OpenJDK: Integer cache',
        url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/lang/Integer.java',
        note: 'Integer.valueOf returns shared objects for small values, by default -128 to 127.',
      },
      {
        project: 'Go: unique package',
        url: 'https://github.com/golang/go/blob/master/src/unique/handle.go',
        note: 'unique.Make gives equal values one shared handle.',
      },
    ],
  },
  {
    slug: 'proxy',
    problem:
      'An object is expensive, remote or sensitive. Callers should not have to handle loading, caching or permission checks every time they use it.',
    solution:
      'Put a stand-in with the same interface in front of the real object. The stand-in decides when, whether and how the call reaches it.',
    structure: {
      boxes: [
        { name: 'Client', at: [0, 0] },
        { name: 'Subject', isAbstract: true, members: ['+ request()'], at: [1, 0] },
        { name: 'Proxy', members: ['+ request()'], at: [1, 1] },
        { name: 'RealSubject', members: ['+ request()'], at: [2, 1] },
      ],
      links: [
        { from: 'Client', to: 'Subject', kind: 'uses' },
        { from: 'Proxy', to: 'Subject', kind: 'implements' },
        { from: 'RealSubject', to: 'Subject', kind: 'implements' },
        { from: 'Proxy', to: 'RealSubject', kind: 'holds' },
      ],
    },
    pseudocode: `class ReportProxy implements Report
  constructor(user, loadReport)
  real = none

  read()
    if not user.canReadReports: fail AccessDenied
    if real is none: real = loadReport()
    return real.read()`,
    steps: [
      'Extract an interface from the real object if there is none.',
      'Write a proxy that implements it and holds, or can create, the real object.',
      'Add one kind of control: lazy loading, caching, access checks or remote calls.',
      'Return the proxy from the place that used to return the real object.',
    ],
    misuse: [
      {
        name: 'Invisible network call',
        symptom: 'A property access triggers a remote request, and loops become slow without a visible reason.',
        instead: 'Make remote calls explicit in the interface, for example with an async batch method.',
      },
      {
        name: 'Proxy that adds features',
        symptom: 'The wrapper changes the result, such as formatting or compressing it.',
        instead: 'Use Decorator, which readers expect to change behaviour.',
        better: 'patterns/decorator',
      },
    ],
    caseStudies: [
      {
        project: 'Vue: reactive objects',
        url: 'https://github.com/vuejs/core/blob/main/packages/reactivity/src/reactive.ts',
        note: 'Wraps state in a JavaScript Proxy that tracks reads and triggers updates on writes.',
      },
      {
        project: 'Go: ReverseProxy',
        url: 'https://github.com/golang/go/blob/master/src/net/http/httputil/reverseproxy.go',
        note: 'Implements http.Handler and forwards each request to another server.',
      },
    ],
  },
];
