#!/bin/bash

BASE_URL="http://localhost:3001"
ADMIN_TOKEN="changeme"

echo "Testing Public API - should be empty initially"
curl -s "$BASE_URL/api/artifacts" | grep "\[\]" && echo "PASS: GET /api/artifacts empty" || echo "FAIL: GET /api/artifacts"

echo -e "\nCreating an artifact (Admin)..."
curl -s -X POST "$BASE_URL/admin/artifacts" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: $ADMIN_TOKEN" \
  -d '{
    "id": "item-1",
    "title": "First Item",
    "status": "published",
    "sort_order": 1
  }' | grep "Created" && echo "PASS: POST /admin/artifacts" || echo "FAIL: POST /admin/artifacts"

echo -e "\nVerifying artifact creation..."
curl -s "$BASE_URL/api/artifacts" | grep "First Item" && echo "PASS: GET /api/artifacts has item" || echo "FAIL: GET /api/artifacts missing item"

echo -e "\nGetting specific artifact..."
curl -s "$BASE_URL/api/artifacts/item-1" | grep "First Item" && echo "PASS: GET /api/artifacts/:id" || echo "FAIL: GET /api/artifacts/:id"

echo -e "\nTesting Unauthorized Admin Access..."
STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/admin/artifacts" -d '{}')
if [ "$STATUS" == "401" ]; then
  echo "PASS: Unauthorized access blocked (401)"
else
  echo "FAIL: Unauthorized access check failed, got $STATUS"
fi

echo -e "\nCreating a Post..."
curl -s -X POST "$BASE_URL/admin/posts" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: $ADMIN_TOKEN" \
  -d '{
    "slug": "hello-world",
    "title": "Hello World",
    "status": "published",
    "published_at": "2025-01-01T00:00:00Z"
  }' | grep "Created" && echo "PASS: POST /admin/posts" || echo "FAIL: POST /admin/posts"

echo -e "\nVerifying Post..."
curl -s "$BASE_URL/api/posts" | grep "Hello World" && echo "PASS: GET /api/posts" || echo "FAIL: GET /api/posts"
