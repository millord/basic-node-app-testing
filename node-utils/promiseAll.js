// Re-implement Promise.all() — resolves when all promises resolve, rejects on the first rejection.
// Interviewers ask this to test your understanding of how promises work internally. Getting the index-tracking right (not
// just .push) is the senior detail.

// promises: an array of Promises (or plain values — handled below)
function promiseAll(promises) {
  // The outer Promise is what the caller awaits
  return new Promise((resolve, reject) => {
    // Edge case: nothing to wait for — resolve immediately with an empty array
    if (promises.length === 0) return resolve([]);

    // Pre-allocate the results array at the exact length we need
    // This reserves the slots so index-based assignment works correctly
    const results = new Array(promises.length);

    // Tracks how many promises have resolved so far
    let resolved = 0;

    // Iterate over every promise along with its position index
    promises.forEach((p, i) => {
      // Wrap in Promise.resolve() so plain values (e.g. 42, "hello") are
      // treated as already-resolved promises — makes the function more flexible
      Promise.resolve(p)
        .then((val) => {
          // Store the result at the SAME index as its input promise
          // (critical: .push() would break order if faster promises resolve first)
          results[i] = val;

          // One more promise has finished
          resolved++;

          // Only resolve the outer promise once EVERY input promise has settled
          if (resolved === promises.length) resolve(results);
        })

        // Pass reject directly — the first rejection immediately rejects the outer promise
        // Subsequent rejections are ignored because a Promise can only settle once
        .catch(reject);
    });
  });
}

// --- Tests ---

// All three resolve → results array preserves input order, not completion order
promiseAll([Promise.resolve(1), Promise.resolve(2), Promise.resolve(3)]).then(
  console.log,
); // [1, 2, 3]

// One rejects → the outer promise rejects immediately with that reason
promiseAll([Promise.resolve(1), Promise.reject("boom")]).catch(console.error); // 'boom'
