// Retry a failing async function up to N times, doubling the wait between each attempt.
// Every production service calls external APIs that occasionally fail.
// Knowing how to retry with backoff — not a naive
// loop — is a senior-level expectation.

// fn:      the async function to call (and retry if it fails)
// retries: max number of retry attempts after the first failure (default 3)
// delay:   how long to wait (ms) before the first retry (default 200ms)
// factor:  how much to multiply the wait by on each subsequent retry (default 2)
async function withRetry(fn, retries = 3, delay = 200, factor = 2) {
  // Tracks how many times we've failed so far (starts at 0 — no failures yet)
  let attempt = 0;

  // Inner recursive function — each call is one attempt to run fn()
  async function run() {
    try {
      // Try calling fn() — if it resolves, we're done; return the value up the chain
      return await fn();
    } catch (err) {
      // fn() threw or rejected — count this as a failed attempt
      attempt++;

      // If we've already used all our retries, stop and surface the error to the caller
      if (attempt > retries) throw err;

      // Exponential backoff formula:
      // attempt 1 → 200 * 2^0 = 200ms
      // attempt 2 → 200 * 2^1 = 400ms
      // attempt 3 → 200 * 2^2 = 800ms
      const wait = delay * Math.pow(factor, attempt - 1);

      // Log which retry we're on and how long we'll wait
      console.log(`Retry ${attempt} in ${wait}ms...`);

      // Pause execution for `wait` ms before trying again
      // Wrapping setTimeout in a Promise makes it awaitable
      await new Promise((r) => setTimeout(r, wait));

      // Try again — recursion re-enters run() with the updated `attempt` value
      return run();
    }
  }

  // Kick off the first attempt
  return run();
}

// --- Test ---

// Counts total calls so we can simulate a flaky service
let calls = 0;

// A function that rejects the first 2 times, then resolves on the 3rd call
const flakyApi = () =>
  new Promise((res, rej) => {
    calls++;
    calls < 3 ? rej(new Error("fail")) : res("OK");
    //           ↑ fail on call 1 and 2    ↑ succeed on call 3
  });

withRetry(flakyApi)
  .then(console.log) // → 'OK'  (printed after 2 retries)
  .catch(console.error); // would print the error if all retries were exhausted
