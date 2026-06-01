// Build a minimal EventEmitter supporting on(), emit(), and off().
// Node's entire async model rests on EventEmitter. Implementing it
// from scratch shows you understand the Observer
// pattern — a guaranteed interview topic.

class EventEmitter {
  constructor() {
    // Central registry: keys are event names, values are arrays of callbacks
    // e.g. { 'greet': [fn1, fn2], 'error': [fn3] }
    this.listeners = {};
  }

  // Register a callback to be called whenever `event` is emitted
  on(event, callback) {
    // If this event has no array yet, create an empty one before pushing
    if (!this.listeners[event]) this.listeners[event] = [];

    // Append the callback to the list for this event
    this.listeners[event].push(callback);

    // Return `this` so calls can be chained: emitter.on('a', fn).on('b', fn)
    return this;
  }

  // Fire all callbacks registered under `event`, forwarding any arguments
  emit(event, ...args) {
    // Collect all callbacks for this event, or fall back to [] if none exist
    // (avoids a crash when emitting an event nobody is listening to)
    (this.listeners[event] || []).forEach((fn) => fn(...args));
    //                                              ↑
    //                              Spread args so each callback
    //                              receives them as normal parameters

    return this; // Allow chaining: emitter.emit('a').emit('b')
  }

  // Unsubscribe a specific callback from an event
  off(event, callback) {
    // If nothing is registered for this event, there's nothing to remove
    if (!this.listeners[event]) return this;

    // Rebuild the array excluding the callback we want to remove
    // Comparison is by reference (fn !== callback), so only the exact
    // function instance is removed — other listeners are untouched
    this.listeners[event] = this.listeners[event].filter(
      (fn) => fn !== callback,
    );

    return this; // Allow chaining: emitter.off('a', fn).off('b', fn)
  }
}

// --- Test ---

const ee = new EventEmitter();

// Named function — required for off() to work (you need the reference to remove it)
const greet = (name) => console.log(`Hello, ${name}!`);

// Register `greet` as a listener for the "greet" event
ee.on("greet", greet);

ee.emit("greet", "Juan"); // → Hello, Juan!  (listener fires)

// Remove `greet` from the "greet" event listeners
ee.off("greet", greet);

ee.emit("greet", "Juan"); // → (silence — the array is now empty)
