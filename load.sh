#!/bin/bash

# simple load generator for your Express CRUD API
# makes requests every 30 seconds

while true; do
  echo "=== $(date) ==="

  # Create
  curl -s -X POST http://localhost:3000/items \
    -H "Content-Type: application/json" \
    -d '{"name":"Item-'"$(date +%s)"'","value":'$RANDOM'}'
  echo

  # Read all
  curl -s -X GET http://localhost:3000/items
  echo

  # Update (tries item id=1, adjust as needed)
  curl -s -X PUT http://localhost:3000/items/3 \
    -H "Content-Type: application/json" \
    -d '{"name":"Updated-'"$(date +%s)"'"}'
  echo
  
      # Create
  curl -s -X POST http://localhost:3000/items \
    -H "Content-Type: application/json" \
    -d '{"name":"Item-'"$(date +%s)"'","value":'$RANDOM'}'
  echo
  
    # Read all
  curl -s -X GET http://localhost:3000/items/4
  echo

  echo "Sleeping 5s..."
  sleep 5
done
