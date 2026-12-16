import { choosePlan } from './ai.js';

// Large hands give a boss many more replies to consider. Plan concurrently
// with the player, from a structured clone taken before any cards are queued.
self.onmessage = ({ data }) => self.postMessage(choosePlan(data, 1, 10));
