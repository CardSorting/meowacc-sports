import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumbs from './Breadcrumbs';

interface CatalogProduct {
    id: number;
    name: string;
    type: string;
    currency: string;
    description?: string;
    is_discontinued?: boolean;
    is_visible?: boolean;
    images?: string[];
}

interface CatalogVariant {
    id: number;
    product_id: number;
    name: string;
    size?: string;
    color?: string;
    color_code?: string;
    availability_status?: string;
    retail_price?: string;
    currency?: string;
    image?: string;
}

interface SelectedVariant {
    variant: CatalogVariant;
    files: File[];
    fileUrls: string[];
    retailPrice?: string;
}

interface ProductConfig {
    name: string;
    externalId: string;
    syncToStore: boolean;
}

const PrintfulProductCreator: React.FC = () => {
    const navigate = useNavigate();
    const adminToken = localStorage.getItem('admin_token') || localStorage.getItem('admin_secret');

    // Step management
    const [currentStep, setCurrentStep] = useState(1);
    const totalSteps = 5;

    // Data state
    const [catalogProducts, setCatalogProducts] = useState<CatalogProduct[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null);
    const [variants, setVariants] = useState<CatalogVariant[]>([]);
    const [selectedVariants, setSelectedVariants] = useState<Map<number, SelectedVariant>>(new Map());
    const [productConfig, setProductConfig] = useState<ProductConfig>({
        name: '',
        externalId: '',
        syncToStore: true
    });

    // UI state
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [uploading, setUploading] = useState<number | null>(null);

    // Fetch catalog products
    useEffect(() => {
        fetchCatalogProducts();
    }, []);

    // Fetch variants when product is selected
    useEffect(() => {
        if (selectedProduct) {
            fetchVariants(selectedProduct.id);
            setProductConfig(prev => ({
                ...prev,
                name: prev.name || selectedProduct.name,
                externalId: prev.externalId || `pf-${selectedProduct.id}-${Date.now()}`
            }));
        }
    }, [selectedProduct]);

    const fetchCatalogProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch('/admin/printful/catalog/products?limit=50', {
                headers: { 'X-Admin-Token': adminToken || '' }
            });
            if (!res.ok) throw new Error('Failed to fetch catalog products');
            const data = await res.json();
            setCatalogProducts(data.data || []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchVariants = async (productId: number) => {
        setLoading(true);
        try {
            const res = await fetch(`/admin/printful/catalog/variants/${productId}`, {
                headers: { 'X-Admin-Token': adminToken || '' }
            });
            if (!res.ok) throw new Error('Failed to fetch variants');
            const data = await res.json();
            setVariants(data.data || []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleProductSelect = (product: CatalogProduct) => {
        setSelectedProduct(product);
        setSelectedVariants(new Map());
        setCurrentStep(2);
    };

    const handleVariantToggle = (variant: CatalogVariant) => {
        const newSelected = new Map(selectedVariants);
        if (newSelected.has(variant.id)) {
            newSelected.delete(variant.id);
        } else {
            newSelected.set(variant.id, {
                variant,
                files: [],
                fileUrls: [],
                retailPrice: variant.retail_price
            });
        }
        setSelectedVariants(newSelected);
    };

    const handleFileUpload = async (variantId: number, file: File) => {
        if (file.size > 25 * 1024 * 1024) {
            setError('File size must be less than 25MB');
            return;
        }

        const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
        if (!validTypes.includes(file.type)) {
            setError('File must be PNG, JPG, or PDF');
            return;
        }

        setUploading(variantId);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const res = await fetch('/admin/upload', {
                method: 'POST',
                headers: {
                    'X-Admin-Token': adminToken || ''
                },
                body: formData
            });

            if (!res.ok) throw new Error('Upload failed');
            const data = await res.json();

            const newSelected = new Map<number, SelectedVariant>(selectedVariants);
            const variant = newSelected.get(variantId);
            if (variant) {
                variant.files.push(file);
                variant.fileUrls.push(data.url);
                newSelected.set(variantId, variant);
                setSelectedVariants(newSelected);
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setUploading(null);
        }
    };

    const handleRemoveFile = (variantId: number, fileIndex: number) => {
        const newSelected = new Map<number, SelectedVariant>(selectedVariants);
        const variant = newSelected.get(variantId);
        if (variant) {
            variant.files.splice(fileIndex, 1);
            variant.fileUrls.splice(fileIndex, 1);
            newSelected.set(variantId, variant);
            setSelectedVariants(newSelected);
        }
    };

    const handleCreateProduct = async () => {
        if (!selectedProduct) return;
        if (selectedVariants.size === 0) {
            setError('Please select at least one variant');
            return;
        }

        // Validate all variants have files
        for (const [variantId, selected] of selectedVariants.entries()) {
            if (selected.fileUrls.length === 0) {
                setError(`Variant "${selected.variant.name}" needs at least one design file`);
                return;
            }
        }

        setLoading(true);
        setError(null);

        try {
            // Build sync variants array
            const syncVariants = Array.from<SelectedVariant>(selectedVariants.values()).map(selected => ({
                external_id: `${productConfig.externalId}-${selected.variant.id}`,
                variant_id: selected.variant.id,
                retail_price: selected.retailPrice || selected.variant.retail_price || '0',
                files: selected.fileUrls.map(url => ({
                    type: 'default',
                    url: url
                }))
            }));

            // Create sync product
            const createRes = await fetch('/admin/printful/sync-product', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Admin-Token': adminToken || ''
                },
                body: JSON.stringify({
                    external_id: productConfig.externalId,
                    name: productConfig.name,
                    sync_variants: syncVariants
                })
            });

            if (!createRes.ok) {
                const errorData = await createRes.json();
                throw new Error(errorData.error || 'Failed to create product');
            }

            const createData = await createRes.json();
            const syncProductId = createData.result?.id || createData.result?.sync_product?.id;

            // Optionally sync to store
            if (productConfig.syncToStore && syncProductId) {
                const syncRes = await fetch('/admin/printful/sync', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Admin-Token': adminToken || ''
                    },
                    body: JSON.stringify({ printful_id: syncProductId })
                });

                if (!syncRes.ok) {
                    console.warn('Product created but failed to sync to store');
                }
            }

            alert(`Product "${productConfig.name}" created successfully!`);
            navigate('/admin/printful-sync');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const renderStep1 = () => (
        <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Select Product Template</h2>
            <p className="text-sm text-gray-500 mb-6">Choose a product template from the Printful catalog</p>
            {loading && catalogProducts.length === 0 ? (
                <div className="text-center py-12 text-gray-500">Loading catalog products...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {catalogProducts.map(product => (
                        <div
                            key={product.id}
                            onClick={() => handleProductSelect(product)}
                            className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden cursor-pointer hover:border-gray-900 hover:shadow-md transition-all"
                        >
                            {product.images && product.images[0] && (
                                <div className="w-full h-48 bg-gray-100 overflow-hidden">
                                    <img
                                        src={product.images[0]}
                                        alt={product.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            )}
                            <div className="p-4">
                                <h3 className="font-semibold text-lg mb-1 text-gray-900">{product.name}</h3>
                                <p className="text-gray-500 text-sm">{product.type}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    const renderStep2 = () => (
        <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Select Variants</h2>
            <p className="text-sm text-gray-500 mb-6">Choose which variants to include in your product</p>
            {selectedProduct && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-700">
                        Selected: <strong className="text-gray-900">{selectedProduct.name}</strong>
                    </p>
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {variants.map(variant => {
                    const isSelected = selectedVariants.has(variant.id);
                    return (
                        <div
                            key={variant.id}
                            onClick={() => handleVariantToggle(variant)}
                            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                                isSelected
                                    ? 'border-gray-900 bg-gray-50 shadow-sm'
                                    : 'border-gray-200 hover:border-gray-400'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="font-semibold text-gray-900">{variant.name}</h4>
                                    {variant.size && <p className="text-sm text-gray-600 mt-1">Size: {variant.size}</p>}
                                    {variant.color && <p className="text-sm text-gray-600">Color: {variant.color}</p>}
                                    {variant.retail_price && (
                                        <p className="text-sm font-medium mt-2 text-gray-900">${variant.retail_price}</p>
                                    )}
                                </div>
                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                                    isSelected ? 'border-gray-900 bg-gray-900' : 'border-gray-300'
                                }`}>
                                    {isSelected && <span className="text-white text-xs">✓</span>}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
            {selectedVariants.size > 0 && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-700">
                        <strong className="text-gray-900">{selectedVariants.size}</strong> variant{selectedVariants.size !== 1 ? 's' : ''} selected
                    </p>
                </div>
            )}
        </div>
    );

    const renderStep3 = () => (
        <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Upload Design Files</h2>
            <p className="text-sm text-gray-500 mb-6">
                Upload design files for each selected variant. Supported formats: PNG, JPG, PDF (max 25MB)
            </p>
            <div className="space-y-6">
                {Array.from(selectedVariants.entries()).map(([variantId, selected]) => (
                    <div key={variantId} className="border border-gray-200 rounded-lg p-5 bg-gray-50">
                        <h4 className="font-semibold mb-4 text-gray-900">{selected.variant.name}</h4>
                        <div className="space-y-3">
                            {selected.fileUrls.map((url, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                                    <span className="text-sm text-gray-700">{selected.files[index]?.name || 'File'}</span>
                                    <button
                                        onClick={() => handleRemoveFile(variantId, index)}
                                        className="text-red-600 hover:text-red-700 text-sm font-medium transition-colors"
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                            <label className="block">
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg,application/pdf"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) handleFileUpload(variantId, file);
                                    }}
                                    disabled={uploading === variantId}
                                    className="hidden"
                                />
                                <span className={`inline-block px-4 py-2 rounded-md cursor-pointer font-medium text-sm transition-colors ${
                                    uploading === variantId
                                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                        : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                                }`}>
                                    {uploading === variantId ? 'Uploading...' : '+ Add File'}
                                </span>
                            </label>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderStep4 = () => (
        <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Product Configuration</h2>
            <p className="text-sm text-gray-500 mb-6">Configure your product settings</p>
            <div className="space-y-6 max-w-2xl">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Product Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={productConfig.name}
                        onChange={(e) => setProductConfig({ ...productConfig, name: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                        placeholder="Enter product name..."
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        External ID <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={productConfig.externalId}
                        onChange={(e) => setProductConfig({ ...productConfig, externalId: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                        placeholder="pf-product-123"
                        required
                    />
                    <p className="text-xs text-gray-500 mt-2">Used for store integration (must be unique)</p>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <input
                        type="checkbox"
                        id="syncToStore"
                        checked={productConfig.syncToStore}
                        onChange={(e) => setProductConfig({ ...productConfig, syncToStore: e.target.checked })}
                        className="w-4 h-4 text-gray-900 border-gray-300 rounded focus:ring-gray-900"
                    />
                    <label htmlFor="syncToStore" className="text-sm font-medium text-gray-700">
                        Automatically sync to store after creation
                    </label>
                </div>
            </div>
        </div>
    );

    const renderStep5 = () => (
        <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Review & Create</h2>
            <p className="text-sm text-gray-500 mb-6">Review your product details before creating</p>
            <div className="space-y-6 max-w-2xl">
                <div className="p-6 bg-gray-50 rounded-lg border border-gray-200">
                    <h4 className="font-semibold mb-4 text-gray-900">Product Details</h4>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Name:</span>
                            <span className="font-medium text-gray-900">{productConfig.name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">External ID:</span>
                            <span className="font-mono text-gray-900">{productConfig.externalId}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Template:</span>
                            <span className="font-medium text-gray-900">{selectedProduct?.name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Variants:</span>
                            <span className="font-medium text-gray-900">{selectedVariants.size}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Sync to Store:</span>
                            <span className="font-medium text-gray-900">{productConfig.syncToStore ? 'Yes' : 'No'}</span>
                        </div>
                    </div>
                </div>
                <div className="p-6 bg-gray-50 rounded-lg border border-gray-200">
                    <h4 className="font-semibold mb-4 text-gray-900">Selected Variants</h4>
                    <ul className="space-y-2">
                        {Array.from<SelectedVariant>(selectedVariants.values()).map((selected, index) => (
                            <li key={index} className="text-sm text-gray-700">
                                <span className="font-medium">{selected.variant.name}</span>
                                <span className="text-gray-500 ml-2">
                                    ({selected.fileUrls.length} file{selected.fileUrls.length !== 1 ? 's' : ''})
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-6xl">
            <Breadcrumbs items={[
                { label: 'Printful', path: '/admin/printful-sync' },
                { label: 'Create Product' }
            ]} />
            
            <div className="mb-8">
                <div className="mb-6">
                    <h1 className="text-2xl font-semibold text-gray-900 mb-1">Create Printful Product</h1>
                    <p className="text-sm text-gray-500">Follow the steps below to create a new product</p>
                </div>
                <div className="flex items-center space-x-2 mb-8">
                    {Array.from({ length: totalSteps }, (_, i) => i + 1).map(step => (
                        <React.Fragment key={step}>
                            <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                                    step === currentStep
                                        ? 'bg-gray-900 text-white shadow-md'
                                        : step < currentStep
                                        ? 'bg-gray-600 text-white'
                                        : 'bg-gray-200 text-gray-600'
                                }`}
                            >
                                {step}
                            </div>
                            {step < totalSteps && (
                                <div
                                    className={`h-1 w-16 transition-colors ${
                                        step < currentStep ? 'bg-gray-600' : 'bg-gray-200'
                                    }`}
                                />
                            )}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg border border-red-200 flex items-center gap-2">
                    <span className="font-medium">Error:</span>
                    <span>{error}</span>
                </div>
            )}

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8 mb-6">
                {currentStep === 1 && renderStep1()}
                {currentStep === 2 && renderStep2()}
                {currentStep === 3 && renderStep3()}
                {currentStep === 4 && renderStep4()}
                {currentStep === 5 && renderStep5()}
            </div>

            <div className="flex justify-between bg-white rounded-lg border border-gray-200 p-4">
                <button
                    onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                    disabled={currentStep === 1}
                    className={`px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                        currentStep === 1
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                >
                    Previous
                </button>
                {currentStep < totalSteps ? (
                    <button
                        onClick={() => {
                            if (currentStep === 2 && selectedVariants.size === 0) {
                                setError('Please select at least one variant');
                                return;
                            }
                            setCurrentStep(currentStep + 1);
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium text-sm shadow-sm"
                    >
                        Next
                    </button>
                ) : (
                    <button
                        onClick={handleCreateProduct}
                        disabled={loading}
                        className={`px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                            loading
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                        }`}
                    >
                        {loading ? 'Creating...' : 'Create Product'}
                    </button>
                )}
            </div>
        </div>
    );
};

export default PrintfulProductCreator;

