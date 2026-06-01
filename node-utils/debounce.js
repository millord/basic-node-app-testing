// Return a debounced version of a function — it only fires after N ms of inactivity.
// Classic closure question. Interviewers use this to check if you understand how closures capture timer references and
// how clearTimeout prevents premature execution.

// Returns a new function that delays execution until
// 'delay' ms have passed since the LAST call
function debounce(fn, delay) {
  let timer; // closed over — survives between calls
  return function (...args) {
    // Cancel any previously scheduled call
    clearTimeout(timer);
    // Schedule a fresh call after the delay
    timer = setTimeout(() => {
      fn.apply(this, args); // preserve 'this' context
    }, delay);
  };
}
// Test
const save = debounce((text) => console.log("Saving:", text), 300);
save("a"); // cancelled
save("ab"); // cancelled
save("abc"); // fires after 300ms — only this one
