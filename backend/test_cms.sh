#!/bin/bash

# Configuration
API_URL="http://localhost:3001"
ADMIN_SECRET="changeme"
HEADER_AUTH="X-Admin-Token: $ADMIN_SECRET"
HEADER_CONTENT="Content-Type: application/json"

echo "=== Testing CMS Backend ==="

# 1. Collections
echo ""
echo "--- Testing Collections ---"
echo "Creating Collection 'summer-sale'..."
curl -s -X POST "$API_URL/admin/collections" -H "$HEADER_AUTH" -H "$HEADER_CONTENT" -d '{
  "handle": "summer-sale",
  "title": "Summer Sale 2025",
  "description": "Hot items for summer"
}' | grep "Created" && echo "Success" || echo "Failed"

echo "Getting Collection 'summer-sale'..."
curl -s "$API_URL/api/collections/summer-sale" | grep "Summer Sale 2025" && echo "Success" || echo "Failed"

# 2. Blogs
echo ""
echo "--- Testing Blogs ---"
echo "Creating Blog 'news'..."
curl -s -X POST "$API_URL/admin/blogs" -H "$HEADER_AUTH" -H "$HEADER_CONTENT" -d '{
  "handle": "news",
  "title": "Company News"
}' | grep "Created" && echo "Success" || echo "Failed"

# 3. Articles
echo ""
echo "--- Testing Articles ---"
echo "Creating Article 'launch-day' in 'news'..."
curl -s -X POST "$API_URL/admin/articles" -H "$HEADER_AUTH" -H "$HEADER_CONTENT" -d '{
  "slug": "launch-day",
  "title": "We have launched!",
  "blog_handle": "news",
  "body_html": "<p>Hello world</p>",
  "status": "published",
  "published_at": "2025-01-01T00:00:00Z"
}' | grep "Created" && echo "Success" || echo "Failed"

echo "Listing Articles in 'news'..."
curl -s "$API_URL/api/blogs/news/articles" | grep "launch-day" && echo "Success" || echo "Failed"

# 4. Pages
echo ""
echo "--- Testing Pages ---"
echo "Creating Page 'about-us'..."
curl -s -X POST "$API_URL/admin/pages" -H "$HEADER_AUTH" -H "$HEADER_CONTENT" -d '{
  "handle": "about-us",
  "title": "About Us",
  "body_html": "<h1>About Us</h1><p>We are cool.</p>",
  "status": "published"
}' | grep "Created" && echo "Success" || echo "Failed"

echo "Getting Page 'about-us'..."
curl -s "$API_URL/api/pages/about-us" | grep "About Us" && echo "Success" || echo "Failed"

# 5. Menus
echo ""
echo "--- Testing Menus ---"
echo "Creating Menu 'main-menu'..."
curl -s -X POST "$API_URL/admin/menus" -H "$HEADER_AUTH" -H "$HEADER_CONTENT" -d '{
  "handle": "main-menu",
  "title": "Main Menu",
  "items": [
    { "title": "Home", "url": "/" },
    { "title": "Shop", "type": "collection", "url": "/collections/all" },
    { "title": "About", "type": "page", "url": "/pages/about-us" }
  ]
}' | grep "Created" && echo "Success" || echo "Failed"

echo "Getting Menu 'main-menu'..."
curl -s "$API_URL/api/menus/main-menu" | grep "Main Menu" && echo "Success" || echo "Failed"

echo ""
echo "=== Test Complete ==="
