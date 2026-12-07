import { DIRECTIONS, SIZE } from './config.js';

export const at = ({ x, y }) => y * SIZE + x;
export const position = index => ({ x: index % SIZE, y: Math.floor(index / SIZE) });
export const same = (first, second) => Boolean(first && second && first.x === second.x && first.y === second.y);
export const offset = (point, delta) => ({ x: point.x + delta.x, y: point.y + delta.y });
export const distance = (first, second) => Math.abs(first.x - second.x) + Math.abs(first.y - second.y);
export const inside = ({ x, y }) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;
export const neighbors = point => DIRECTIONS.map(direction => offset(point, direction)).filter(inside);

export function surrounding(point) {
  const result = [];
  for (let y = -1; y <= 1; y++) {
    for (let x = -1; x <= 1; x++) {
      if (x || y) result.push(offset(point, { x, y }));
    }
  }
  return result.filter(inside);
}

export function shuffled(values, random = Math.random) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function reachable(start, canEnter) {
  const visited = new Set([at(start)]);
  const queue = [start];
  for (let index = 0; index < queue.length; index++) {
    for (const next of neighbors(queue[index])) {
      if (!visited.has(at(next)) && canEnter(next)) {
        visited.add(at(next));
        queue.push(next);
      }
    }
  }
  return visited;
}

export function lineFrom(start, direction, passable) {
  const line = [];
  for (let next = offset(start, direction); inside(next) && passable(next); next = offset(next, direction)) {
    line.push(next);
  }
  return line;
}
