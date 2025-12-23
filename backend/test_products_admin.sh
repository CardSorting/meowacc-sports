#!/bin/bash

# Configuration
API_URL="http://localhost:3001"
ADMIN_TOKEN="changeme"

echo "=== Testing Product Management Features ==="

# 1. Create a draft product
echo -e "\n[1] Creating a draft product..."
PRODUCT_ID="test-shoe-$(date +%s)"
CREATE_RES=$(curl -s -X POST "$API_URL/admin/products" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: $ADMIN_TOKEN" \
  -d "{\"id\": \"$PRODUCT_ID\", \"title\": \"Test Sport Shoe\", \"price_cents\": 9900, \"status\": \"draft\"}")

echo "Create Response: $CREATE_RES"
CREATED_ID=$(echo $CREATE_RES | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ "$CREATED_ID" == "$PRODUCT_ID" ]; then
    echo "✅ Product created as draft"
else
    echo "❌ Failed to create product"
    exit 1
fi

# 2. Retrieve Product
echo -e "\n[2] Retrieving product..."
GET_RES=$(curl -s -X GET "$API_URL/admin/products/$PRODUCT_ID" \
  -H "X-Admin-Token: $ADMIN_TOKEN")

echo "Get Response: $GET_RES"
if echo $GET_RES | grep -q "\"status\":\"draft\""; then
    echo "✅ Correct status retrieved"
else
    echo "❌ Incorrect status"
fi

# 3. Update and Publish
echo -e "\n[3] Publishing product..."
UPDATE_RES=$(curl -s -X PUT "$API_URL/admin/products/$PRODUCT_ID" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: $ADMIN_TOKEN" \
  -d "{\"status\": \"published\", \"price_cents\": 12000}")

echo "Update Response: $UPDATE_RES"

# Verify published_at is set
echo "Verifying published_at..."
CHECK_RES=$(curl -s -X GET "$API_URL/admin/products/$PRODUCT_ID" \
  -H "X-Admin-Token: $ADMIN_TOKEN")

if echo $CHECK_RES | grep -q "\"published_at\":\""; then
    echo "✅ published_at was set automatically"
else
    echo "❌ published_at missing"
fi

# 4. List Products
echo -e "\n[4] Listing products..."
LIST_RES=$(curl -s -X GET "$API_URL/admin/products" \
  -H "X-Admin-Token: $ADMIN_TOKEN")

if echo $LIST_RES | grep -q "$PRODUCT_ID"; then
    echo "✅ Product found in admin list"
else
    echo "❌ Product missing from list (Check Firestore indexes if empty)"
    echo "List Response: $LIST_RES"
fi

# 5. Cleanup
echo -e "\n[5] Cleanup..."
DELETE_RES=$(curl -s -X DELETE "$API_URL/admin/products/$PRODUCT_ID" \
  -H "X-Admin-Token: $ADMIN_TOKEN")
echo "Delete Response: $DELETE_RES"

echo -e "\nTest Complete."
