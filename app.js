const express = require("express");
const app = express();
const port = 3000;
const requestRateLimiter = require("./middlewares/rateLimiter");
const cacheMiddleware = require("./middlewares/caching");

// app.use(requestRateLimiter);
app.use(cacheMiddleware);

// Define a route for the root URL
app.get("/", (req, res) => {
  res.json({ messsage: "Hello world!" });
});

// Start the server
app.listen(port, () => {
  console.log(`App listening at http://localhost:${port}`);
});
