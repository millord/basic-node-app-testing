// const cache = new Map();

// Middleware function that caches API responses to avoid redundant processing
// function cacheMiddleware(req, res, next) {
//   // Use the request URL as the unique cache key (e.g. "/api/users?page=1")
//   const key = req.originalUrl;

//   // If a cached response already exists for this URL, return it immediately
//   if (cache.get(key)) {
//     console.log("hit cached");
//     return res.json(cache.get(key)); // Short-circuit: skip the route handler entirely
//   }

//   // Hold a reference to the original res.json method before overriding it
//   const originalJson = res.json.bind(res);

//   // Intercept res.json so we can store the response body in cache before sending it
//   res.json = (body) => {
//     cache.set(key, body); // Save the response body under the URL key for future requests
//     return originalJson(body); // Call the original res.json to actually send the response
//   };

//   // Pass control to the next middleware or route handler
//   next();
// }

const cache = new Map();

// Middleware function that caches API responses to avoid redundant processing
function cacheMiddleware(req, res, next) {
  // Use the request URL as the unique cache key (e.g. "/api/users?page=1")
  const key = req.originalUrl;

  // If a cached response already exists for this URL, return it immediately
  if (cache.get(key)) {
    console.log("hit cached");
    return res.json(cache.get(key)); // Short-circuit: skip the route handler entirely
  }

  // Hold a reference to the original res.json method before overriding it
  const originalJson = res.json.bind(res);

  // Intercept res.json so we can store the response body in cache before sending it
  res.json = (body) => {
    cache.set(key, body); // Save the response body under the URL key for future requests
    return originalJson(body); // Call the original res.json to actually send the response
  };

  // Pass control to the next middleware or route handler
  next();
}

module.exports = cacheMiddleware;
