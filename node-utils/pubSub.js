// Build a publish/subscribe system where multiple subscribers can listen
//  to topics independently. Pub/Sub decouples producers from consumers —
//  the foundation of message queues (Kafka, RabbitMQ). Building it
// from scratch proves you understand the pattern, not just the tool.

class PubSub {
  constructor() {
    // Central registry: keys are topic names, values are Sets of callbacks
    // e.g. { 'orders': Set(fn1, fn2), 'payments': Set(fn3) }
    // Set (not array) ensures the same function can't be registered twice for the same topic
    this.topics = {};
  }

  // Register `callback` to be called whenever `topic` is published to
  subscribe(topic, callback) {
    // If this topic has no Set yet, create one before adding to it
    if (!this.topics[topic]) this.topics[topic] = new Set();

    // Add the callback to this topic's subscriber Set
    // Duplicate adds are silently ignored by Set — no double-firing
    this.topics[topic].add(callback);

    // Return a closure the caller can invoke to unsubscribe later
    // Captures `topic` and `callback` by reference — no arguments needed at call time
    return () => this.topics[topic].delete(callback);
  }

  // Deliver `data` to every subscriber currently registered under `topic`
  publish(topic, data) {
    // If nobody is listening to this topic yet, exit silently — not an error
    if (!this.topics[topic]) return;

    // Call every subscriber in insertion order, passing the published data
    this.topics[topic].forEach((cb) => cb(data));
  }
}

// --- Test ---

const ps = new PubSub();

// Subscribe first listener; store the returned unsubscribe function for later
const unsub = ps.subscribe("orders", (order) => {
  console.log("Order received:", order);
});

// Subscribe a second, independent listener to the same topic
// (no reference kept — this one will stay subscribed for the lifetime of ps)
ps.subscribe("orders", (order) => {
  console.log("Email sent for:", order.id);
});

// Publish to "orders" — both subscribers fire independently
ps.publish("orders", { id: "ORD-1", item: "Book" });
// → "Order received: { id: 'ORD-1', item: 'Book' }"
// → "Email sent for: ORD-1"

// Call the unsubscribe closure — removes only the first callback from the Set
unsub();

// Only the email subscriber remains; the first one is gone
ps.publish("orders", { id: "ORD-2", item: "Pen" });
// → "Email sent for: ORD-2"  (first subscriber is silent)
