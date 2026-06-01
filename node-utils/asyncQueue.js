// Process an array of async tasks but run at most N of them concurrently.
// This mirrors real-world scenarios: uploading files, calling third-party APIs with rate limits, or bulk DB writes.
// Interviewers love seeing you avoid Promise.all blindly.

// tasks: array of functions that return a Promise (lazy — not started yet)
// limit: max number of tasks allowed to run at the same time
async function asyncQueue(tasks, limit) {
  // Will hold each task's result at the same index as its position in tasks[]
  const results = [];

  // Tracks how many tasks are currently in-flight (started but not yet resolved)
  let active = 0;

  // Points to the next task in tasks[] that hasn't been started yet
  let index = 0;

  // Wrap everything in a Promise so we can resolve it once ALL tasks finish
  return new Promise((resolve) => {
    function runNext() {
      // Base case: no more tasks to start AND nothing still running → we're done
      if (index === tasks.length && active === 0) {
        return resolve(results); // Hand the final results array to the caller
      }

      // Keep launching tasks as long as we're below the concurrency limit
      // and there are still tasks left to start
      while (active < limit && index < tasks.length) {
        // Capture the current index before incrementing,
        // so each closure remembers which slot it belongs to
        const i = index++;

        // One more task is now running
        active++;

        // Execute the task (call the function to get its Promise)
        tasks[i]().then((result) => {
          // Store the resolved value at the correct position (preserves order)
          results[i] = result;

          // This task finished — free up its concurrency slot
          active--;

          // A slot opened up: try to start the next pending task
          runNext();
        });
      }
    }

    // Kick off the first batch of tasks (up to `limit` at once)
    runNext();
  });
}

// --- Usage example ---

// delay() is a factory: calling it returns a function that returns a Promise
// The outer () => wraps the Promise so it's lazy — it only starts when called
const delay = (ms, val) => () =>
  new Promise((res) => setTimeout(() => res(val), ms));

// Pass 3 tasks but only allow 2 to run at the same time
// A and B start immediately; C starts only after A or B finishes
asyncQueue([delay(200, "A"), delay(100, "B"), delay(300, "C")], 2).then(
  console.log,
); // ['A', 'B', 'C'] — order matches tasks[], not completion order
