// Create a middleware that will works as a rate limiter.
// it will get a maximum of 5 request in a window of 5 seconds by IP
// the error that return when reach the rate limit is 429

//Set important variales for max request, window time and the map data structure
// const ipMap = new Map();
// const MAX_REQUESTS = 5;
// const WINDOW_MS = 5000;
// function requestRateLimiter(req, res, next) {
//   // get important variables for ip, time and the ipMap default value
//   const ip = req.ip;
//   const now = Date.now();
//   // entry -> how many times this request has been done and the time from now
//   const entry = ipMap.get(ip) ?? { count: 0, windowStart: now };

//   // reset window if expired
//   if (now - entry.windowStart >= WINDOW_MS) {
//     entry.count = 0;
//     entry.windowStart = now;
//   }
//   //increment the count and set the IP
//   entry.count++;
//   ipMap.set(ip, entry);
//   // if count > MAX_REQUEST send the 429
//   if (entry.count > MAX_REQUESTS) {
//     return res.status(429).json({ error: "Too Many Requests" });
//   }

//   next();
// }
// Create a middleware that will works as a rate limiter.
// it will get a maximum of 5 request in a window of 5 seconds by IP
// the error that return when reach the rate limit is 429
const MAX_REQUEST = 5;
const WINDOW_MS = 5000;
const ipMap = new Map();
function requestRateLimiter(req, res, next) {
  // Set important variales for max request, window time and the map data structure
  // get important variables for ip, time and the ipMap default value
  const ip = req.ip;
  const now = Date.now();
  const entry = ipMap.get(ip) ?? { count: 0, windowStart: now };
  // reset window if expired
  if (now - entry.windowStart >= WINDOW_MS) {
    entry.count = 0;
    entry.windowStart = now;
  }
  //increment the count and set the IP
  entry.count += 1;
  ipMap.set(ip, entry);
  // if count > MAX_REQUEST send the 429
  if (entry.count >= MAX_REQUEST) {
    return res.status(429).json({
      message: "Too Many Request",
    });
  }
  next();
}

module.exports = requestRateLimiter;
