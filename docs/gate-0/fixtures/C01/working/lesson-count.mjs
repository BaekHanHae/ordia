export function countCompleted(items) {
  return items.filter(({ completed }) => completed === true).length;
}
