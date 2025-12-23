#!/bin/bash

# Test script for Printful integration endpoints

BASE_URL="http://localhost:3001"
ADMIN_SECRET="changeme"

echo "Testing Printful Products List..."
curl -X GET "$BASE_URL/admin/printful/products" \
     -H "X-Admin-Token: $ADMIN_SECRET" \
     -i

echo -e "\n\nTesting Printful Sync (should fail if ID is invalid or API key is missing)..."
curl -X POST "$BASE_URL/admin/printful/sync" \
     -H "X-Admin-Token: $ADMIN_SECRET" \
     -H "Content-Type: application/json" \
     -d '{"printful_id": "12345"}' \
     -i

echo -e "\n\nDone."
