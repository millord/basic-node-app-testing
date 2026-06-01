# Make 5 initial requests which should be OK
for i in {1..5}; do
  status_code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/)
  echo "Request $i: $status_code"
done

# Short delay to separate the initial batch from the rate-limited requests
# sleep 2

# Make 10 requests which should be rate-limited (429 Too Many Requests)
for i in {1..10}; do
  status_code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/)
  echo "Request $i: $status_code"
done

# Longer delay to ensure the rate limiter window has reset
sleep 6

# Make 5 more requests which should be OK again
for i in {1..5}; do
  status_code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/)
  echo "Request $i: $status_code"
done