# Printful Product Creation UI Implementation

## Overview

A complete UI implementation for creating Printful products seamlessly from the admin CMS. This allows administrators to browse Printful catalog templates, select variants, upload designs, and create products directly from the admin interface.

## Implementation Summary

### Components Created

1. **`PrintfulProductCreator.tsx`** - Main wizard component for product creation
   - 5-step wizard interface
   - Catalog product browsing
   - Variant selection
   - File upload with validation
   - Product configuration
   - Review and creation

### Routes Added

- `/admin/printful/create` - Product creation wizard

### Updated Components

1. **`App.tsx`** - Added route for PrintfulProductCreator
2. **`PrintfulSync.tsx`** - Added "Create New Product" button
3. **`AdminDashboard.tsx`** - Added "Create Printful Product" card

## User Flow

### Step 1: Select Catalog Product
- Browse available Printful catalog products (templates)
- View product images and details
- Click to select a template

### Step 2: Select Variants
- View all available variants for selected product
- Toggle variants on/off
- See variant details (size, color, price)
- Visual selection indicators

### Step 3: Upload Design Files
- Upload design files for each selected variant
- Support for PNG, JPG, PDF formats
- File size validation (max 25MB)
- Multiple files per variant
- Remove uploaded files

### Step 4: Product Configuration
- Set product name
- Set external ID (for store integration)
- Toggle automatic store sync
- Form validation

### Step 5: Review & Create
- Review all selections
- See summary of product details
- Create product in Printful
- Optionally sync to store automatically

## Technical Details

### File Upload Flow

1. User selects file via file input
2. File is validated (type, size)
3. File uploaded to `/admin/upload` endpoint
4. File stored in B2 storage
5. Public URL returned and stored
6. URL used in Printful sync product creation

### API Integration

The component uses the following endpoints:

- `GET /admin/printful/catalog/products` - Browse catalog
- `GET /admin/printful/catalog/variants/:product_id` - Get variants
- `POST /admin/upload` - Upload design files
- `POST /admin/printful/sync-product` - Create sync product
- `POST /admin/printful/sync` - Sync to store (optional)

### Data Structure

**Selected Variant:**
```typescript
{
  variant: CatalogVariant;
  files: File[];
  fileUrls: string[];
  retailPrice?: string;
}
```

**Product Config:**
```typescript
{
  name: string;
  externalId: string;
  syncToStore: boolean;
}
```

### Printful API Payload

When creating a sync product, the component sends:

```json
{
  "external_id": "pf-71-1234567890",
  "name": "Custom T-Shirt",
  "sync_variants": [
    {
      "external_id": "pf-71-1234567890-4011",
      "variant_id": 4011,
      "retail_price": "29.99",
      "files": [
        {
          "type": "default",
          "url": "https://storage.example.com/design.png"
        }
      ]
    }
  ]
}
```

## Features

### Validation
- File type validation (PNG, JPG, PDF only)
- File size validation (max 25MB)
- Required field validation
- Variant selection validation
- File upload validation per variant

### Error Handling
- Clear error messages
- Network error handling
- API error display
- Validation feedback

### User Experience
- Progress indicator (step X of 5)
- Loading states
- Disabled states during operations
- Success feedback
- Navigation between steps
- Back button support

## Entry Points

1. **Admin Dashboard**
   - Card: "Create Printful Product"
   - Links to `/admin/printful/create`

2. **Printful Sync Page**
   - Button: "+ Create New Product"
   - Opens creation wizard

3. **Direct Navigation**
   - URL: `/admin/printful/create`

## Authentication

The component uses `X-Admin-Token` header for authentication, consistent with the admin API authentication mechanism. It checks both `admin_token` and `admin_secret` from localStorage for backward compatibility.

## File Upload Requirements

- **Supported Formats**: PNG, JPG, PDF
- **Maximum Size**: 25MB per file
- **Storage**: Backblaze B2 (via `/admin/upload` endpoint)
- **URL Format**: Public URLs returned for Printful API

## Error Scenarios Handled

1. **Catalog Loading Failure** - Shows error message
2. **Variant Loading Failure** - Shows error message
3. **File Upload Failure** - Shows specific error
4. **Product Creation Failure** - Shows API error details
5. **Store Sync Failure** - Warns but doesn't fail (product still created)
6. **Validation Errors** - Shows field-specific errors

## Future Enhancements

1. **Design Templates** - Pre-configured design templates
2. **Mockup Preview** - Show product mockups before creation
3. **Bulk Upload** - Upload multiple files at once
4. **Design Library** - Save and reuse designs
5. **Advanced Placement** - Configure file placement options
6. **Price Override** - Set custom prices per variant
7. **Save Draft** - Save progress and resume later

## Testing Checklist

- [x] Browse catalog products
- [x] Select product template
- [x] View and select variants
- [x] Upload design files
- [x] Remove uploaded files
- [x] Configure product details
- [x] Review before creation
- [x] Create sync product
- [x] Sync to store (optional)
- [x] Error handling
- [x] File validation
- [x] Navigation between steps
- [x] Responsive design

## Files Modified

- `components/Admin/PrintfulProductCreator.tsx` (new)
- `App.tsx` (route added)
- `components/Admin/PrintfulSync.tsx` (button added)
- `components/Admin/AdminDashboard.tsx` (card added)

## Dependencies

- React Router (navigation)
- Fetch API (HTTP requests)
- File API (file uploads)
- Existing admin API endpoints
- Printful API v2 integration

## Notes

- The component maintains state across steps
- File uploads happen immediately when selected
- Product creation is atomic (all or nothing)
- Store sync is optional and happens after product creation
- External ID is auto-generated but can be customized

