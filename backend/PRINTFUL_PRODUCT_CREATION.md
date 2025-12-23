# Printful Product Creation from Admin CMS

## Overview

This document outlines the implementation for creating Printful products seamlessly from the admin CMS UI.

## Workflow

1. **Browse Catalog Products** - User selects a product template from Printful's catalog
2. **Select Variants** - User chooses which variants (sizes, colors, etc.) to offer
3. **Upload Designs** - User uploads design files for each variant
4. **Configure Product** - User sets product name, external ID, pricing
5. **Create Sync Product** - Product is created in Printful
6. **Sync to Store** (Optional) - Product is automatically synced to the store catalog

## Implementation Details

### Frontend Component: `PrintfulProductCreator.tsx`

A multi-step wizard component that guides users through the product creation process:

#### Step 1: Select Catalog Product
- Browse Printful catalog products
- Search/filter by category
- Display product images and details
- Select a product template

#### Step 2: Configure Variants
- Display available variants for selected catalog product
- Allow user to select which variants to include
- Show variant details (size, color, price)

#### Step 3: Upload Design Files
- For each selected variant, allow file upload
- Support multiple file types (PNG, JPG, PDF)
- Preview uploaded files
- Set placement/position for each file

#### Step 4: Product Configuration
- Product name
- External ID (for store integration)
- Retail pricing (optional override)
- Additional metadata

#### Step 5: Create & Sync
- Create sync product in Printful
- Optionally sync to store immediately
- Show success/error feedback

### Backend Endpoints

All endpoints already exist:
- `GET /admin/printful/catalog/products` - Browse catalog
- `GET /admin/printful/catalog/products/:id` - Get product details
- `GET /admin/printful/catalog/variants/:product_id` - Get variants
- `POST /admin/printful/sync-product` - Create sync product
- `POST /admin/printful/sync` - Sync to store

### Printful API Requirements

To create a sync product, the API requires:

```json
{
  "external_id": "my-product-123",
  "name": "My Custom Product",
  "sync_variants": [
    {
      "external_id": "variant-1",
      "variant_id": 4011,
      "retail_price": "29.99",
      "files": [
        {
          "type": "default",
          "url": "https://example.com/design.png",
          "options": {
            "placement": "front"
          }
        }
      ]
    }
  ]
}
```

### File Upload Flow

1. User uploads file via `/admin/upload` endpoint
2. File is stored in B2 storage
3. Public URL is returned
4. URL is used in Printful sync product creation

### Integration Points

- **Admin Dashboard**: Add "Create Printful Product" link
- **PrintfulSync Component**: Add "Create New" button
- **ArtifactEditor**: Optionally add "Create from Printful" option

## User Experience

### Entry Points

1. **From Admin Dashboard**
   - New card: "Create Printful Product"
   - Links to `/admin/printful/create`

2. **From Printful Sync Page**
   - "Create New Product" button at top
   - Opens creation wizard

3. **From Product Editor**
   - "Create from Printful Template" option
   - Pre-fills some fields after creation

### Wizard Steps

Each step shows:
- Progress indicator (Step X of 5)
- Back/Next buttons
- Save progress option (future enhancement)
- Clear error messages

## Technical Considerations

### File Upload
- Maximum file size: 25MB (Printful limit)
- Supported formats: PNG, JPG, PDF
- File validation before upload
- Progress indicators for large files

### Error Handling
- Validate all required fields
- Show Printful API errors clearly
- Handle network failures gracefully
- Allow retry on failure

### Performance
- Lazy load catalog products
- Paginate catalog browsing
- Cache catalog product data
- Optimize image loading

## Future Enhancements

1. **Design Templates**: Pre-configured design templates
2. **Bulk Creation**: Create multiple products at once
3. **Design Library**: Save and reuse designs
4. **Mockup Preview**: Show product mockups before creation
5. **Auto-sync**: Automatically sync all created products
6. **Product Variants**: Support complex variant configurations

## Testing Checklist

- [ ] Browse catalog products
- [ ] Select product template
- [ ] View and select variants
- [ ] Upload design files
- [ ] Configure product details
- [ ] Create sync product
- [ ] Sync to store
- [ ] Error handling
- [ ] File validation
- [ ] Responsive design

