#!/bin/bash

BASE_URL="http://localhost:3001"
ADMIN_TOKEN="changeme"

echo "Running Product Management Tests..."

# 0. Clean up if exists (ignore error)
curl -s -X DELETE "$BASE_URL/admin/artifacts/prod-1" \
  -H "X-Admin-Token: $ADMIN_TOKEN" > /dev/null

echo -e "\n1. Creating a Product (SKU: TEST-SKU)..."
curl -s -X POST "$BASE_URL/admin/artifacts" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: $ADMIN_TOKEN" \
  -d '{
    "id": "prod-1",
    "title": "Test Product",
    "kind": "product",
    "status": "published",
    "sku": "TEST-SKU",
    "inventory_count": 10,
    "sort_order": 1
  }' | grep "Created" && echo "PASS: Product Created" || echo "FAIL: Product Creation"

echo -e "\n2. Verifying Product in /api/products..."
RESPONSE=$(curl -s "$BASE_URL/api/products")
echo "$RESPONSE" | grep "TEST-SKU" && echo "PASS: Found SKU in /api/products" || echo "FAIL: SKU missing in /api/products"
echo "$RESPONSE" | grep '"inventory_count":10' && echo "PASS: Inventory is 10" || echo "FAIL: Inventory mismatch"

echo -e "\n3. Testing Filter /api/artifacts?kind=product..."
curl -s "$BASE_URL/api/artifacts?kind=product" | grep "prod-1" && echo "PASS: Filter works" || echo "FAIL: Filter failed"

echo -e "\n4. Updating Inventory..."
curl -s -X PUT "$BASE_URL/admin/artifacts/prod-1" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: $ADMIN_TOKEN" \
  -d '{
    "inventory_count": 50
  }' | grep "Updated" && echo "PASS: Product Updated" || echo "FAIL: Product Update"

echo -e "\n5. Verifying Update..."
curl -s "$BASE_URL/api/artifacts/prod-1" | grep '"inventory_count":50' && echo "PASS: Inventory updated to 50" || echo "FAIL: Update Verification Failed"

echo -e "\nDone."
