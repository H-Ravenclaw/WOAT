type Equal<X, Y> =
  (<T>() => T extends X ? 1 : 2) extends
  (<T>() => T extends Y ? 1 : 2) ? true : false;

type Expect<T extends true> = T;

function foo(): string {
  return "foo";
}
type ReturnValue = ReturnType<typeof foo>

// eslint-disable-next-line @typescript-eslint/no-unused-vars
type tests = [
  Expect<Equal<ReturnValue, string>>
]

// ------------------------------

interface User {
  name: string;
  age: number;
}
interface Product {
  name: string;
  price: number;
}

const p = () => {
  return Promise.resolve<User>({
     name: "foo", age: 12
  })
}
const p2 = () => {
  return new Promise<User>(resolve => {
    resolve({
      name: "foo", age: 12
    })
  })
}

type PromiseValue = Awaited<ReturnType<typeof p>>
type PromiseValue2 = Awaited<ReturnType<typeof p2>>

// eslint-disable-next-line @typescript-eslint/no-unused-vars
type tests2 = [
  Expect<Equal<PromiseValue, { name: string, age: number }>>
]
// eslint-disable-next-line @typescript-eslint/no-unused-vars
type tests3 = [
  Expect<Equal<PromiseValue2, { name: string, age: number }>>
]

// ------------------------------

/**
 * Adds two numbers together 
 * @example
 * add(1, 2)
 */
const add = (a: number, b: number) => a + b;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const result = add(1, 2)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
type tests4 = [
  Expect<Equal<typeof result, number>>
]

// ------------------------------

function setRange(range: [number, number]) {
  const x = range[0]
  const y = range[1]

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  type tests = [
    Expect<Equal<typeof x, number>>,
    Expect<Equal<typeof y, number>>,
  ]
}

setRange([1, 2])

type functionType = () => void

const f1: functionType = function f1 () {
  console.log("foo")
  return 123
}
const result1 = f1()
console.log("result1", result1)

// ------------------------------

const s = new Set<number>()
s.add(1)
s.add(2)
s.add(3)

// @ts-expect-error - Set only accepts numbers
s.add("abc")
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
s.add({ name: "Max" })

// ------------------------------

// test shortcut control + shift + r
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const func = () => {
  const randomPercentage = `${(Math.random() * 100).toFixed(2)}%`
  console.log(randomPercentage)
}

// ------------------------------

Boolean()

// ------------------------------

type Event1 = {
  message: string
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars
/*
const processUserMap = (eventMap: Map<string, Event1>) => {
  if (eventMap && eventMap.has("error")) {
    const message = eventMap.get("error").message
    throw new Error(message)
  }
}
*/
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const processUserMap = (eventMap: Map<string, Event1>) => {
  const event = eventMap.get("error")
  if (event) {
    const message = event.message
    throw new Error(message)
  }
}

// ------------------------------

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function testEle () {
  const appElement = document.getElementById("app")
  if (!appElement) {
    // return false
    throw new Error("App element not found")
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  type testElement = Expect<Equal<typeof appElement, HTMLElement>>
}

// ------------------------------

class InputType {
  is: boolean = false
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const f3 = (input: unknown) => {
  console.log(input)
  if (input instanceof InputType) {
    console.log(input.is)
  }
}

const unknown_a: unknown = "abc"
if (typeof unknown_a === 'string') unknown_a.toUpperCase()

// ------------------------------

type Item = {
  name: string
  price: number
}
type cart = {
  items: Item[]
}
const shoppingCart: cart = {
  items: []
}

shoppingCart.items.push({ name: "Apple", price: 1.99 })

// ------------------------------

const throwErro = (message: string): never => {
  throw new Error(message)
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const handleSearchParams = (params: { id?: string }) => {
  const id = params.id || throwErro("No id provided")
  console.log(id)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  type test = Expect<Equal<typeof id, string>>
}

// ------------------------------

type hierarchy = "abc" | string
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const hierarchyWord: hierarchy = "efg"

// ------------------------------

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const findUserByName = (searchParams: { name?: string }, users: { id: string; name: string }[]) => {
  if (searchParams.name) {
    const name = searchParams.name
    return users.filter(user => user.name.includes(name))
  }
}

// ------------------------------

type Circle = {
  kind: "circle";
  radius: number;
}
type Square = {
  kind: "square";
  sideLength: number;
}
type Shape = Circle | Square

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const calculateArea = (shape: Shape) => {
  if (shape.kind === 'circle') {
    return Math.PI * shape.radius * shape.radius
  } else {
    return shape.sideLength * shape.sideLength
  }
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const calculateArea2 = (shape: Shape) => {
  if (shape.kind === 'circle') {
    const { radius } = shape
    return Math.PI * radius * radius
  } else {
    const { sideLength } = shape
    return sideLength * sideLength
  }
}

// ------------------------------

interface A {
  name: string
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface a extends A {
  name: "abc"
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const a: a = { name: "abc" }
// eslint-disable-next-line @typescript-eslint/no-unused-vars
// @ts-expect-error Type '"dddd"' is not assignable to type '"abc"'
const a1: a = { name: "dddd" }
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const A1: A = { name: "dddd" }

// ------------------------------

type E = "abc" | 123
// eslint-disable-next-line @typescript-eslint/no-unused-vars
type a2 = {
  // @ts-expect-error An index signature parameter type cannot be a literal type or generic type. Consider using a mapped object type instead
  [key: E]: number
  a: number
  b: 123
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars
type a3 = {
  [key in E]: number
  // @ts-expect-error A mapped type may not declare properties or methods
  a: number
}

// ------------------------------

type u = "name" | "email"
interface U {
  name: string
  email: string
  age: number
  address: string
}
type p = Pick<U, u>

// ------------------------------

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const f4 = (entity: User | Product) => {
  entity.name
  if ("price" in entity) entity.price
  // @ts-expect-error Property 'price' does not exist on type 'User | Product'
  if (entity.hasOwnProperty("price")) entity.price
}

// ------------------------------

function add1 (this: { x: number, y: number }, z: number) {
  return this.x + this.y + z
}
const o1 = { x: 1, y: 2, add1 }
o1.add1(10)

// ------------------------------

class C {
  p1 = 'p1'
  p2 = 'p2'

  move () {}
}

type C1 = typeof C
type C2 = C

// ------------------------------

const cross = {
  name: "abc",
  age: 18,
  move () { console.log("move") }
}

type cross = typeof cross

function testCross (p: cross) {
  p.move()
}
type params = Parameters<typeof testCross>
