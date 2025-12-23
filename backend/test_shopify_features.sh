#!/bin/bash

# Configuration
API_URL="http://localhost:3001"
ADMIN_TOKEN="changeme"

echo "=== Testing Shopify-like CMS Features ==="

# 1. Assets API
echo -e "\n[1] Testing Assets API..."
# Create a dummy file
echo "test content" > test_asset.txt

# Upload file (should create Asset)
echo "Uploading file..."
UPLOAD_RESPONSE=$(curl -s -X POST "$API_URL/admin/upload" \
  -H "X-Admin-Token: $ADMIN_TOKEN" \
  -F "file=@test_asset.txt;type=text/plain")

echo "Upload Response: $UPLOAD_RESPONSE"
ASSET_ID=$(echo $UPLOAD_RESPONSE | grep -o '"asset_id":"[^"]*' | cut -d'"' -f4)

if [ -z "$ASSET_ID" ]; then
  echo "❌ Upload failed to return asset_id"
else
  echo "✅ Asset created with ID: $ASSET_ID"
fi

# List Assets
echo "Listing assets..."
curl -s -X GET "$API_URL/admin/assets" \
  -H "X-Admin-Token: $ADMIN_TOKEN" | grep "$ASSET_ID" > /dev/null

if [ $? -eq 0 ]; then
  echo "✅ Asset listed successfully"
else
  echo "❌ Asset not found in list"
fi

# 2. Redirects API
echo -e "\n[2] Testing Redirects API..."
REDIRECT_PATH="/old-page-$(date +%s)"
TARGET="/new-page"

echo "Creating redirect..."
REDIRECT_RES=$(curl -s -X POST "$API_URL/admin/redirects" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: $ADMIN_TOKEN" \
  -d "{\"path\": \"$REDIRECT_PATH\", \"target\": \"$TARGET\"}")

echo "Redirect Response: $REDIRECT_RES"
REDIRECT_ID=$(echo $REDIRECT_RES | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ -z "$REDIRECT_ID" ]; then
    echo "❌ Failed to create redirect"
else
    echo "✅ Redirect created with ID: $REDIRECT_ID"
fi

# Test Duplicate
echo "Testing duplicate redirect..."
DUP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$API_URL/admin/redirects" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: $ADMIN_TOKEN" \
  -d "{\"path\": \"$REDIRECT_PATH\", \"target\": \"/another\"}")

if [ "$DUP_CODE" -eq 409 ]; then
    echo "✅ Duplicate correctly rejected (409)"
else
    echo "❌ Duplicate check failed (Code: $DUP_CODE)"
fi

# 3. Metafields API
echo -e "\n[3] Testing Metafields API..."
OWNER_RESOURCE="artifact"
OWNER_ID="test-artifact-id"
NAMESPACE="global"
KEY="test_key"
VALUE="test_value"

echo "Creating metafield..."
META_RES=$(curl -s -X POST "$API_URL/admin/metafields" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Token: $ADMIN_TOKEN" \
  -d "{\"owner_resource\": \"$OWNER_RESOURCE\", \"owner_id\": \"$OWNER_ID\", \"namespace\": \"$NAMESPACE\", \"key\": \"$KEY\", \"value\": \"$VALUE\", \"type\": \"string\"}")

echo "Metafield Response: $META_RES"
META_ID=$(echo $META_RES | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ -z "$META_ID" ]; then
    echo "❌ Failed to create metafield"
else
    echo "✅ Metafield created with ID: $META_ID"
fi

# List Metafields
echo "Listing metafields..."
curl -s -X GET "$API_URL/admin/metafields?owner_resource=$OWNER_RESOURCE&owner_id=$OWNER_ID" \
  -H "X-Admin-Token: $ADMIN_TOKEN" | grep "$META_ID" > /dev/null

if [ $? -eq 0 ]; then
    echo "✅ Metafield listed successfully"
else
    echo "❌ Metafield not found in list"
fi

# Cleanup
echo -e "\n[4] Cleanup..."
if [ ! -z "$ASSET_ID" ]; then
    curl -s -X DELETE "$API_URL/admin/assets/$ASSET_ID" -H "X-Admin-Token: $ADMIN_TOKEN"
    echo "Deleted Asset"
fi
if [ ! -z "$REDIRECT_ID" ]; then
    curl -s -X DELETE "$API_URL/admin/redirects/$REDIRECT_ID" -H "X-Admin-Token: $ADMIN_TOKEN"
    echo "Deleted Redirect"
fi
if [ ! -z "$META_ID" ]; then
    curl -s -X DELETE "$API_URL/admin/metafields/$META_ID" -H "X-Admin-Token: $ADMIN_TOKEN"
    echo "Deleted Metafield"
fi
rm test_asset.txt

echo -e "\nTest Complete."
