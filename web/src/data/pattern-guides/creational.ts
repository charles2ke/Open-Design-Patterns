import type { PatternGuide } from '../../types/pattern-guide';

export const creationalGuides: PatternGuide[] = [
  {
    slug: 'singleton',
    problem:
      'Several parts of a program need the same resource, such as loaded configuration. If each part creates its own copy, the copies drift apart and the setup cost is paid many times.',
    solution:
      'Make the constructor private and let the class create its only instance. Every caller asks one accessor, which returns the same object each time.',
    structure: {
      boxes: [
        { name: 'Client', at: [0, 0] },
        { name: 'Singleton', members: ['- instance', '+ getInstance()'], at: [1, 0] },
      ],
      links: [{ from: 'Client', to: 'Singleton', kind: 'uses' }],
    },
    pseudocode: `class Singleton
  private static instance = none
  private constructor()

  static getInstance()
    lock
      if instance is none
        instance = new Singleton()
    return instance`,
    steps: [
      'Make the constructor private so no other code can create an instance.',
      'Add a private static field that holds the instance.',
      'Add a static accessor that creates the instance on first use and is safe when threads race.',
      'Pass the instance into the classes that need it, so tests can pass a substitute.',
    ],
    misuse: [
      {
        name: 'Global variable in disguise',
        symptom: 'Classes call getInstance() deep inside methods, so their constructors hide what they need.',
        instead:
          'Create one object at start-up and pass it to constructors. The object is still shared, but the dependency is visible.',
      },
      {
        name: 'Singleton as a performance fix',
        symptom: 'The object is cheap and has no shared state, and nobody can say why there must be only one.',
        instead: 'Use an ordinary class. Many small shared values that repeat are a job for Flyweight.',
        better: 'patterns/flyweight',
      },
    ],
    caseStudies: [
      {
        project: 'OpenJDK: Runtime',
        url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/lang/Runtime.java',
        note: 'One private static instance per JVM, returned by Runtime.getRuntime().',
      },
      {
        project: 'CPython: logging',
        url: 'https://github.com/python/cpython/blob/main/Lib/logging/__init__.py',
        note: 'getLogger returns the same logger for the same name: one instance per key.',
      },
    ],
  },
  {
    slug: 'factory-method',
    problem:
      'A class runs a fixed workflow but the object it works on varies. Creating concrete classes inside the workflow means editing it for every new variant.',
    solution:
      'Move the creation into one overridable method that returns an interface. The workflow calls that method, and each subclass decides which product to return.',
    structure: {
      boxes: [
        { name: 'Creator', isAbstract: true, members: ['+ operation()', '# createProduct()'], at: [0, 0] },
        { name: 'Product', isAbstract: true, members: ['+ use()'], at: [1, 0] },
        { name: 'ConcreteCreator', members: ['# createProduct()'], at: [0, 1] },
        { name: 'ConcreteProduct', members: ['+ use()'], at: [1, 1] },
      ],
      links: [
        { from: 'Creator', to: 'Product', kind: 'uses' },
        { from: 'ConcreteCreator', to: 'Creator', kind: 'implements' },
        { from: 'ConcreteProduct', to: 'Product', kind: 'implements' },
        { from: 'ConcreteCreator', to: 'ConcreteProduct', kind: 'creates' },
      ],
    },
    pseudocode: `abstract class Creator
  abstract createProduct() -> Product

  operation()
    product = createProduct()
    product.use()

class ConcreteCreator extends Creator
  createProduct()
    return new ConcreteProduct()`,
    steps: [
      'Give all products one interface with the methods the workflow needs.',
      'Replace each constructor call in the workflow with a call to a new factory method.',
      'Declare the factory method on the base class, abstract or with a sensible default.',
      'Add one subclass per variant and override only the factory method.',
    ],
    misuse: [
      {
        name: 'Subclass for a single line',
        symptom: 'Each creator subclass exists only to override the factory method and has no other behaviour.',
        instead: 'Pass a creation function to the constructor instead of adding a parallel class hierarchy.',
      },
      {
        name: 'Families through separate factory methods',
        symptom: 'Several factory methods must always be overridden together or the products do not match.',
        instead: 'Group them in one factory object so a matching set is chosen at once.',
        better: 'patterns/abstract-factory',
      },
    ],
    caseStudies: [
      {
        project: 'OpenJDK: AbstractList',
        url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/AbstractList.java',
        note: 'Collection code asks iterator() for an Iterator, and each collection decides which class to return.',
      },
      {
        project: 'Go: database/sql drivers',
        url: 'https://github.com/golang/go/blob/master/src/database/sql/driver/driver.go',
        note: 'Driver.Open returns a Conn interface, so each database driver supplies its own connection type.',
      },
    ],
  },
  {
    slug: 'abstract-factory',
    problem:
      'Products come in families that must match, such as light-theme buttons with light-theme menus. Creating them one by one lets mismatched combinations slip through.',
    solution:
      'Define one factory interface with a creation method per product. Each concrete factory builds a complete matching family, and the client holds a single factory.',
    structure: {
      boxes: [
        { name: 'Client', at: [0, 0] },
        { name: 'AbstractFactory', isAbstract: true, members: ['+ createButton()', '+ createMenu()'], at: [1, 0] },
        { name: 'AbstractProduct', isAbstract: true, members: ['+ render()'], at: [2, 0] },
        { name: 'ConcreteFactory', members: ['+ createButton()', '+ createMenu()'], at: [1, 1] },
        { name: 'ConcreteProduct', members: ['+ render()'], at: [2, 1] },
      ],
      links: [
        { from: 'Client', to: 'AbstractFactory', kind: 'uses' },
        { from: 'AbstractFactory', to: 'AbstractProduct', kind: 'creates' },
        { from: 'ConcreteFactory', to: 'AbstractFactory', kind: 'implements' },
        { from: 'ConcreteProduct', to: 'AbstractProduct', kind: 'implements' },
        { from: 'ConcreteFactory', to: 'ConcreteProduct', kind: 'creates' },
      ],
    },
    pseudocode: `interface ThemeFactory
  createButton() -> Button
  createMenu() -> Menu

class DarkThemeFactory implements ThemeFactory
  createButton() return new DarkButton()
  createMenu()   return new DarkMenu()

buildScreen(factory: ThemeFactory)
  factory.createButton().render()
  factory.createMenu().render()`,
    steps: [
      'List the products and the families they come in as a table.',
      'Write one interface per product (the table columns).',
      'Write a factory interface with one creation method per product.',
      'Add one concrete factory per family and choose it once, at start-up.',
    ],
    misuse: [
      {
        name: 'Family of one',
        symptom: 'The factory interface has one method, or only one concrete factory exists.',
        instead: 'Use a single factory method, or call the constructor until a second family is real.',
        better: 'patterns/factory-method',
      },
      {
        name: 'Factory for step-by-step assembly',
        symptom: 'Creation methods take long parameter lists and must be called in a certain order.',
        instead: 'Assemble one complex object with Builder. Abstract Factory is for sets of simple ones.',
        better: 'patterns/builder',
      },
    ],
    caseStudies: [
      {
        project: 'EF Core: IDatabaseProvider',
        url: 'https://github.com/dotnet/efcore/blob/main/src/EFCore/Storage/IDatabaseProvider.cs',
        note: 'A related idea: each database provider registers a whole matching set of services.',
      },
      {
        project: 'OpenJDK: DocumentBuilderFactory',
        url: 'https://github.com/openjdk/jdk/blob/master/src/java.xml/share/classes/javax/xml/parsers/DocumentBuilderFactory.java',
        note: 'An abstract factory class whose implementation is chosen at run time. It creates one product rather than a family.',
      },
    ],
  },
  {
    slug: 'builder',
    problem:
      'An object needs many settings, most of them optional. Constructors with long parameter lists are hard to read and easy to call with values in the wrong order.',
    solution:
      'Collect the settings in a separate builder with one named method per setting. A final build() call checks them and returns the finished object.',
    structure: {
      boxes: [
        { name: 'Director', members: ['+ construct()'], at: [0, 0] },
        { name: 'Builder', isAbstract: true, members: ['+ setPart()', '+ build()'], at: [1, 0] },
        { name: 'ConcreteBuilder', members: ['+ setPart()', '+ build()'], at: [1, 1] },
        { name: 'Product', at: [2, 1] },
      ],
      links: [
        { from: 'Director', to: 'Builder', kind: 'uses' },
        { from: 'ConcreteBuilder', to: 'Builder', kind: 'implements' },
        { from: 'ConcreteBuilder', to: 'Product', kind: 'creates' },
      ],
    },
    pseudocode: `class RequestBuilder
  url = none, timeout = 30

  withUrl(value)     url = value;     return this
  withTimeout(value) timeout = value; return this

  build()
    if url is none: fail "url is required"
    return new Request(url, timeout)

request = new RequestBuilder().withUrl("/users").build()`,
    steps: [
      'Separate required settings from optional ones and pick defaults for the optional ones.',
      'Create a builder with one method per setting that returns the builder.',
      'Validate everything together in build(), then return an immutable product.',
      'Add a director only if the same build sequence repeats in several places.',
    ],
    misuse: [
      {
        name: 'Builder for a tiny object',
        symptom: 'The builder repeats two or three fields that a constructor could take directly.',
        instead: 'Use a constructor, named arguments or an options object.',
      },
      {
        name: 'Half-built products',
        symptom: 'Callers read fields from the builder, or build() returns objects that are missing required data.',
        instead: 'Keep the builder private to construction and make build() the only way to get a product.',
      },
    ],
    caseStudies: [
      {
        project: 'Rust: std::process::Command',
        url: 'https://github.com/rust-lang/rust/blob/master/library/std/src/process.rs',
        note: 'Chained arg, env and current_dir calls describe a process; spawn or output starts it.',
      },
      {
        project: 'EF Core: ModelBuilder',
        url: 'https://github.com/dotnet/efcore/blob/main/src/EFCore/ModelBuilder.cs',
        note: 'Builds the entity model through fluent configuration calls.',
      },
    ],
  },
  {
    slug: 'prototype',
    problem:
      'You need a copy of an object, but its class is unknown to you or its setup is expensive. Copying field by field from outside misses private state.',
    solution:
      'Give objects a clone() method. Each class knows how to copy itself, so callers can duplicate a configured example without knowing its concrete type.',
    structure: {
      boxes: [
        { name: 'Client', at: [0, 0] },
        { name: 'Prototype', isAbstract: true, members: ['+ clone()'], at: [1, 0] },
        { name: 'ConcretePrototype', members: ['- state', '+ clone()'], at: [1, 1] },
      ],
      links: [
        { from: 'Client', to: 'Prototype', kind: 'uses' },
        { from: 'ConcretePrototype', to: 'Prototype', kind: 'implements' },
      ],
    },
    pseudocode: `interface Prototype
  clone() -> Prototype

class Shape implements Prototype
  clone()
    copy = new Shape()
    copy.color = color
    copy.points = copy of each point
    return copy

second = selectedShape.clone()`,
    steps: [
      'Declare clone() on the shared interface or base class.',
      'In each class, copy its own fields and decide per field between a deep and a shared copy.',
      'Give the copy a new identity where one exists, such as a database id.',
      'If you keep a set of ready-made examples, store them in a registry and clone from it.',
    ],
    misuse: [
      {
        name: 'Cloning to avoid a constructor',
        symptom: 'Objects are cheap and their class is known, but code clones a template and overwrites most fields.',
        instead: 'Call the constructor, or a builder when there are many settings.',
        better: 'patterns/builder',
      },
      {
        name: 'Cloning live resources',
        symptom: 'Copies share file handles, sockets or locks, and closing one breaks the other.',
        instead: 'Clone the configuration only and open a fresh resource for the copy.',
      },
    ],
    caseStudies: [
      {
        project: 'three.js: Object3D',
        url: 'https://github.com/mrdoob/three.js/blob/dev/src/core/Object3D.js',
        note: 'clone() and copy() duplicate scene objects, optionally with all their children.',
      },
    ],
  },
];
