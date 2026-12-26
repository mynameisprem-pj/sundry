/** A small, safe expression evaluator. It never runs user input as code. */
type Fn = (...args: number[]) => number;

const factorial = (n: number): number => {
  if (n < 0 || !Number.isInteger(n)) throw new Error("Factorial needs a whole number, 0 or more");
  let result = 1;
  for (let i = 2; i <= n && result < Infinity; i++) result *= i;
  return result;
};

export function evaluate(input: string, { degrees = false } = {}): number {
  const toRad = (x: number) => (degrees ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (degrees ? (x * 180) / Math.PI : x);
  const functions: Record<string, Fn> = {
    sqrt: Math.sqrt,
    cbrt: Math.cbrt,
    abs: Math.abs,
    ln: Math.log,
    log: Math.log10,
    exp: Math.exp,
    round: Math.round,
    floor: Math.floor,
    ceil: Math.ceil,
    min: Math.min,
    max: Math.max,
    sin: (x) => Math.sin(toRad(x)),
    cos: (x) => Math.cos(toRad(x)),
    tan: (x) => Math.tan(toRad(x)),
    asin: (x) => fromRad(Math.asin(x)),
    acos: (x) => fromRad(Math.acos(x)),
    atan: (x) => fromRad(Math.atan(x)),
  };
  const constants: Record<string, number> = { pi: Math.PI, e: Math.E };

  const source = input
    .replace(/[×✕]/g, "*")
    .replace(/[÷]/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/π/g, "pi")
    .replace(/√/g, "sqrt")
    .replace(/(\d),(?=\d{2,3}(\D|$))/g, "$1")
    .toLowerCase();
  const tokens = source.match(/\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[a-z]+|\*\*|[-+*/^%!(),]|\S/g) ?? [];
  let position = 0;

  const peek = () => tokens[position];
  const accept = (token: string) => (peek() === token ? (position++, true) : false);
  const expect = (token: string) => {
    if (!accept(token)) throw new Error(token === ")" ? "A bracket is not closed" : `Expected ${token}`);
  };

  function sum(): number {
    let value = product();
    for (;;) {
      const plus = accept("+");
      if (!plus && !accept("-")) return value;
      // "200 + 15%" means 15 percent of 200, as on a pocket calculator.
      const start = position;
      let right = product();
      if (tokens[position - 1] === "%" && isPlainPercent(start, position)) right *= value;
      value = plus ? value + right : value - right;
    }
  }

  const isPlainPercent = (from: number, to: number) => to - from === 2 && /^[\d.]/.test(tokens[from]);

  function product(): number {
    let value = unary();
    for (;;) {
      if (accept("*")) value *= unary();
      else if (accept("/")) value /= unary();
      else if (accept("mod")) value %= unary();
      else if (accept("of")) value *= unary();
      else if (peek() !== undefined && /^[a-z(]/.test(peek()) && peek() !== "mod" && peek() !== "of") value *= power();
      else return value;
    }
  }

  function unary(): number {
    if (accept("-")) return -unary();
    if (accept("+")) return unary();
    return power();
  }

  function power(): number {
    const base = postfix();
    return accept("^") || accept("**") ? base ** unary() : base;
  }

  function postfix(): number {
    let value = atom();
    for (;;) {
      if (accept("!")) value = factorial(value);
      else if (accept("%")) value /= 100;
      else return value;
    }
  }

  function atom(): number {
    const token = tokens[position++];
    if (token === undefined) throw new Error("The sum is not finished");
    if (/^[\d.]/.test(token)) return Number(token);
    if (token === "(") {
      const value = sum();
      expect(")");
      return value;
    }
    if (Object.hasOwn(constants, token)) return constants[token];
    if (Object.hasOwn(functions, token)) {
      if (!accept("(")) return functions[token](postfix());
      const args = [sum()];
      while (accept(",")) args.push(sum());
      expect(")");
      return functions[token](...args);
    }
    throw new Error(`"${token}" is not something I can calculate`);
  }

  const result = sum();
  if (position < tokens.length) throw new Error(`Unexpected "${tokens[position]}"`);
  if (Number.isNaN(result)) throw new Error("That has no real answer");
  return result;
}
