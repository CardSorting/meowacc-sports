# Printful API Integration

This document describes the Printful API v2 integration in the backend admin API.

## Overview

The backend includes a comprehensive Printful API v2 integration that allows administrators to manage Printful products, sync them to the store, and handle orders. The implementation follows Printful's modern API v2 standards with proper error handling, type safety, and response structure handling.

## Features

- ✅ **API v2 Compliance**: Uses the latest Printful API v2 endpoints
- ✅ **Type Safety**: Full TypeScript type definitions for API responses
- ✅ **Error Handling**: Custom exception classes with detailed error information
- ✅ **Authentication**: Bearer token authentication (OAuth 2.0 compatible)
- ✅ **Pagination**: Support for paginated responses with paging metadata
- ✅ **Store Sync**: Sync Printful products directly to the store catalog

## Configuration

### Environment Variables

Set the following environment variable:

```bash
PRINTFUL_API_KEY=your_printful_api_token_here
```

**Note**: Printful uses private API tokens (not legacy API keys). You can create one in your Printful account under Settings → API.

## API Endpoints

All endpoints require admin authentication via the `adminAuth` middleware. Use either:
- `Authorization: Bearer <firebase_token>` header, or
- `X-Admin-Token: <admin_secret>` header

### Sync Products

#### List Sync Products
```
GET /admin/printful/products
```

**Query Parameters:**
- `limit` (optional, default: 20) - Number of products to return
- `offset` (optional, default: 0) - Pagination offset

**Response:**
```json
{
  "data": [
    {
      "id": "12345",
      "external_id": "product-123",
      "name": "Custom T-Shirt",
      "variants": 5,
      "synced": 5,
      "thumbnail_url": "https://..."
    }
  ],
  "paging": {
    "total": 100,
    "offset": 0,
    "limit": 20
  }
}
```

#### Get Specific Sync Product
```
GET /admin/printful/products/:id
```

Returns detailed information about a specific sync product including all variants.

#### Get Sync Product Variants
```
GET /admin/printful/variants/:sync_product_id
```

Returns all variants for a specific sync product.

### Catalog Products (Templates)

#### List Catalog Products
```
GET /admin/printful/catalog/products
```

**Query Parameters:**
- `limit` (optional, default: 20)
- `offset` (optional, default: 0)
- `category_id` (optional) - Filter by category

Returns available product templates from Printful's catalog.

#### Get Catalog Product
```
GET /admin/printful/catalog/products/:id
```

Returns details for a specific catalog product template.

#### Get Catalog Product Variants
```
GET /admin/printful/catalog/variants/:product_id
```

Returns all available variants for a catalog product.

### Sync Product Management

#### Create Sync Product
```
POST /admin/printful/sync-product
```

**Request Body:**
```json
{
  "external_id": "my-product-123",
  "name": "My Custom Product",
  "sync_variants": [
    {
      "external_id": "variant-1",
      "variant_id": 4011,
      "retail_price": "29.99",
      "files": [...]
    }
  ]
}
```

Creates a new sync product in Printful.

#### Update Sync Product
```
PUT /admin/printful/sync/:id
```

Updates an existing sync product.

#### Delete Sync Product
```
DELETE /admin/printful/sync/:id
```

Deletes a sync product from Printful.

### Store Sync

#### Sync Product to Store
```
POST /admin/printful/sync
```

**Request Body:**
```json
{
  "printful_id": "12345"
}
```

This endpoint:
1. Fetches the product details from Printful
2. Maps it to the store's artifact/product format
3. Saves it to Firestore as a draft product
4. Returns the created product

**Response:**
```json
{
  "message": "Synced successfully",
  "id": "pf-12345",
  "product": {
    "id": "pf-12345",
    "title": "Custom T-Shirt",
    "kind": "product",
    "status": "draft",
    ...
  }
}
```

### Store Information

#### Get Store Info
```
GET /admin/printful/store
```

Returns information about the connected Printful store.

### Orders

#### List Orders
```
GET /admin/printful/orders
```

**Query Parameters:**
- `limit` (optional, default: 20)
- `offset` (optional, default: 0)
- `status` (optional) - Filter by order status

Returns a list of orders from Printful.

#### Get Order
```
GET /admin/printful/orders/:id
```

Returns detailed information about a specific order.

## Error Handling

The API uses a custom `PrintfulApiException` class for structured error handling. Errors include:

- **Status Code**: HTTP status code from Printful API
- **Error Code**: Printful-specific error code
- **Message**: Human-readable error message
- **Field Errors**: Array of field-specific validation errors (when available)

**Error Response Format:**
```json
{
  "error": "Product not found",
  "code": 404,
  "errors": [
    {
      "field": "printful_id",
      "message": "Invalid product ID"
    }
  ]
}
```

### Common Error Codes

- `400` - Bad Request (invalid parameters)
- `401` - Unauthorized (invalid API key)
- `404` - Not Found (product/order doesn't exist)
- `429` - Rate Limit Exceeded
- `500` - Internal Server Error

## Implementation Details

### Type Definitions

The implementation includes TypeScript interfaces for:

- `PrintfulSyncProduct` - Sync product structure
- `PrintfulSyncVariant` - Variant structure
- `PrintfulApiResponse<T>` - Generic API response wrapper
- `PrintfulApiError` - Error response structure
- `PrintfulApiException` - Custom exception class

### API v2 Response Structure

Printful API v2 returns responses in this format:

```typescript
{
  code: number;        // HTTP status code
  result: T;           // Actual data (array or object)
  paging?: {          // Pagination info (for list endpoints)
    total: number;
    offset: number;
    limit: number;
  };
}
```

The backend automatically extracts the `result` field and formats responses for frontend compatibility.

### Request Headers

All requests to Printful API include:

```
Authorization: Bearer <PRINTFUL_API_KEY>
Content-Type: application/json
User-Agent: Meowacc-Sports-Backend/1.0
```

## Usage Examples

### Example: List and Sync Products

```bash
# List available Printful products
curl -X GET "http://localhost:3001/admin/printful/products?limit=10" \
  -H "X-Admin-Token: your_admin_secret"

# Sync a product to the store
curl -X POST "http://localhost:3001/admin/printful/sync" \
  -H "X-Admin-Token: your_admin_secret" \
  -H "Content-Type: application/json" \
  -d '{"printful_id": "12345"}'
```

### Example: Browse Catalog

```bash
# List catalog products
curl -X GET "http://localhost:3001/admin/printful/catalog/products?limit=20" \
  -H "X-Admin-Token: your_admin_secret"

# Get catalog product details
curl -X GET "http://localhost:3001/admin/printful/catalog/products/71" \
  -H "X-Admin-Token: your_admin_secret"
```

### Example: Manage Orders

```bash
# List recent orders
curl -X GET "http://localhost:3001/admin/printful/orders?limit=10&status=fulfilled" \
  -H "X-Admin-Token: your_admin_secret"

# Get order details
curl -X GET "http://localhost:3001/admin/printful/orders/12345" \
  -H "X-Admin-Token: your_admin_secret"
```

## Frontend Integration

The frontend `PrintfulSync` component (`components/Admin/PrintfulSync.tsx`) uses these endpoints:

- `GET /admin/printful/products` - To display available products
- `POST /admin/printful/sync` - To sync products to the store

The component expects responses in the format:
```json
{
  "data": [...],
  "paging": {...}
}
```

This format is automatically provided by the backend routes.

## Best Practices

1. **Error Handling**: Always check for errors and handle `PrintfulApiException` appropriately
2. **Pagination**: Use `limit` and `offset` for large datasets
3. **Rate Limiting**: Be aware of Printful's rate limits (typically 120 requests/minute)
4. **Product Sync**: Products are synced as drafts by default - review before publishing
5. **External IDs**: Use meaningful `external_id` values for easier tracking

## Testing

Use the provided test script:

```bash
./test_printful.sh
```

Or test manually with curl:

```bash
# Test product listing
curl -X GET "http://localhost:3001/admin/printful/products" \
  -H "X-Admin-Token: changeme" \
  -i
```

## References

- [Printful API v2 Documentation](https://developers.printful.com/docs/)
- [Printful API v2 Preview](https://developers.printful.com/docs/v2-preview/)
- [Printful Help Center - API v2](https://help.printful.com/hc/en-us/articles/10293184543260-What-should-I-know-about-Printful-s-API-v2)

## Files

- `backend/src/printful.ts` - Printful API service implementation
- `backend/src/routes.ts` - Admin API routes (Printful endpoints)
- `components/Admin/PrintfulSync.tsx` - Frontend component
- `backend/test_printful.sh` - Test script

