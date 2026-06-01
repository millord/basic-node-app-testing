// Read a large text file line by line using Node streams — without
// loading it all into memory. A senior dev knows never to fs.readFileSync()
// a 2 GB log file. Streams are the right tool, and readline is the idiomatic
// Node way.

const fs = require("fs");
const readline = require("readline");

// filePath: path to the file to process (can be gigabytes — memory usage stays flat)
function processLargeFile(filePath) {
  // Open the file as a Readable stream — Node pulls chunks from disk on demand
  // { encoding: "utf8" } means chunks arrive as strings, not raw Buffers
  const fileStream = fs.createReadStream(filePath, { encoding: "utf8" });

  // Wrap the raw byte stream with readline so we get one clean line at a time
  const rl = readline.createInterface({
    input: fileStream, // The stream readline will read from

    crlfDelay: Infinity, // Treat \r\n (Windows line endings) as a single newline
    // Infinity means no timeout between \r and \n
  });

  // Running counter — incremented each time a new line is received
  let lineCount = 0;

  // 'line' fires once per line as readline detects each newline character
  rl.on("line", (line) => {
    lineCount++;

    // `line` is just the text of that one line — the rest of the file is not in memory
    // Only print the first 3 lines to avoid flooding the console on large files
    if (lineCount <= 3) console.log(`Line ${lineCount}: ${line}`);
  });

  // 'close' fires when the entire file has been read and the stream is exhausted
  rl.on("close", () => {
    // Safe place to report final stats — all lines have been processed by now
    console.log(`Done. Total lines: ${lineCount}`);
  });

  // 'error' fires if anything goes wrong at the stream level
  // (file not found, permissions denied, disk read failure, etc.)
  rl.on("error", (err) => {
    console.error("Stream error:", err.message);
  });
}

// Kick off the stream — nothing above runs until this is called
processLargeFile("./sample.txt");
