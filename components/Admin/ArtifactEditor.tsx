import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Product } from '../../types';
import Breadcrumbs from './Breadcrumbs';

interface ArtifactEditorProps {
    artifact?: Product | null;
    onSave: () => void;
    onCancel: () => void;
}

const ArtifactEditor: React.FC<ArtifactEditorProps> = ({ artifact, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        id: '',
        title: '',
        subtitle: '',
        category: '',
        status: 'draft',
        price_cents: 0,
        sort_order: 0,
        excerpt: '',
        shop_url: '',
        is_available: 0
    });

    useEffect(() => {
        if (artifact) {
            setFormData({
                id: artifact.id,
                title: artifact.title,
                subtitle: artifact.subtitle || '',
                category: artifact.category || '',
                status: (artifact as any).status || 'draft', // Type cast if status not yet in Product type
                price_cents: (artifact as any).price_cents || 0,
                sort_order: (artifact as any).sort_order || 0,
                excerpt: (artifact as any).excerpt || '',
                shop_url: (artifact as any).shop_url || '',
                is_available: (artifact as any).is_available ? 1 : 0
            });
        }
    }, [artifact]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (artifact) {
                await api.put(`/admin/artifacts/${formData.id}`, formData);
            } else {
                await api.post('/admin/artifacts', formData);
            }
            onSave();
        } catch (err: any) {
            alert(`Error saving: ${err.message}`);
        }
    };

    return (
        <div>
            <Breadcrumbs items={[
                { label: 'Products', path: '/admin/artifacts' },
                { label: artifact ? 'Edit Product' : 'New Product' }
            ]} />
            
            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-gray-900 mb-1">{artifact ? 'Edit Product' : 'New Product'}</h1>
                <p className="text-sm text-gray-500">Create or update a product in your store</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Product ID <span className="text-red-500">*</span>
                            </label>
                            <input
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none font-mono text-sm"
                                value={formData.id}
                                onChange={e => setFormData({ ...formData, id: e.target.value })}
                                disabled={!!artifact}
                                placeholder="product-id"
                                required
                            />
                            <p className="mt-1 text-xs text-gray-500">Unique identifier for this product</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status
                            </label>
                            <select
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                                value={formData.status}
                                onChange={e => setFormData({ ...formData, status: e.target.value })}
                            >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                                <option value="archived">Archived</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            placeholder="Enter product title..."
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Subtitle
                        </label>
                        <input
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                            value={formData.subtitle}
                            onChange={e => setFormData({ ...formData, subtitle: e.target.value })}
                            placeholder="Enter product subtitle..."
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Category
                            </label>
                            <input
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                placeholder="e.g., Apparel, Accessories"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Sort Order
                            </label>
                            <input
                                type="number"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                                value={formData.sort_order}
                                onChange={e => setFormData({ ...formData, sort_order: Number(e.target.value) })}
                                placeholder="0"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Price (cents)
                            </label>
                            <input
                                type="number"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                                value={formData.price_cents}
                                onChange={e => setFormData({ ...formData, price_cents: Number(e.target.value) })}
                                placeholder="1999"
                            />
                            <p className="mt-1 text-xs text-gray-500">Price in cents (e.g., 1999 = $19.99)</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Shop URL
                            </label>
                            <input
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                                value={formData.shop_url || ''}
                                onChange={e => setFormData({ ...formData, shop_url: e.target.value })}
                                placeholder="https://..."
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Excerpt
                        </label>
                        <textarea
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                            value={formData.excerpt || ''}
                            onChange={e => setFormData({ ...formData, excerpt: e.target.value })}
                            placeholder="Product description..."
                            rows={4}
                        />
                    </div>

                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <input
                            type="checkbox"
                            id="is_available"
                            checked={!!formData.is_available}
                            onChange={e => setFormData({ ...formData, is_available: e.target.checked ? 1 : 0 })}
                            className="w-4 h-4 text-gray-900 border-gray-300 rounded focus:ring-gray-900"
                        />
                        <label htmlFor="is_available" className="text-sm font-medium text-gray-700">
                            Available for purchase
                        </label>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors font-medium text-sm"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium text-sm shadow-sm"
                        >
                            {artifact ? 'Save' : 'Create Product'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ArtifactEditor;
