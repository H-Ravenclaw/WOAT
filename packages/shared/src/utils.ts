// Placeholder shared utilities
export function noop(): void {}

export function assert(condition: any, message = 'Assertion failed'): asserts condition {
  if (!condition) throw new Error(message)
}
