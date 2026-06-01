const NodeCache = require("node-cache");

// Create a cache instance with a 60-second TTL (time-to-live)
// After 60s, entries expire automatically and the next request will re-fetch fresh data
const cache = new NodeCache({ stdTTL: 60 });

// Middleware function that caches API responses to avoid redundant processing
function cacheMiddleware(req, res, next) {
  // Use the request URL as the unique cache key (e.g. "/api/users?page=1")
  const key = req.originalUrl;

  // Check if a cached response exists for this URL
  const cachedResponse = cache.get(key);

  // If a cached response exists, return it immediately
  if (cachedResponse) {
    console.log("hit cached");
    return res.json(cachedResponse); // Short-circuit: skip the route handler entirely
  }

  // Hold a reference to the original res.json method before overriding it
  const originalJson = res.json.bind(res);

  // Intercept res.json so we can store the response body in cache before sending it
  res.json = (body) => {
    // Only cache successful responses (2xx status codes)
    if (res.statusCode >= 200 && res.statusCode < 300) {
      cache.set(key, body); // Save the response body under the URL key for future requests
    }
    return originalJson(body); // Call the original res.json to actually send the response
  };

  // Pass control to the next middleware or route handler
  next();
}
