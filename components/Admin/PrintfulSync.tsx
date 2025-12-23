import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ShoppingBag } from 'lucide-react';
import Breadcrumbs from './Breadcrumbs';
import SkeletonLoader from './SkeletonLoader';

interface PrintfulProduct {
    id: string;
    name: string;
    thumbnail_url: string;
    variants_count?: number;
    external_id?: string;
}

const PrintfulSync: React.FC = () => {
    const [products, setProducts] = useState<PrintfulProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const adminSecret = localStorage.getItem('admin_secret');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await fetch('/admin/printful/products', {
                headers: { 'Authorization': `Bearer ${adminSecret}` }
            });
            if (!res.ok) throw new Error('Failed to fetch from Printful');
            const data = await res.json();
            setProducts(data.data || []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSync = async (pfId: string) => {
        setSyncing(pfId);
        setError(null);
        try {
            const res = await fetch('/admin/printful/sync', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminSecret}`
                },
                body: JSON.stringify({ printful_id: pfId })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Sync failed');

            alert(`Successfully synced: ${data.product.title}`);
            // Optionally redirect to the new product's editor
            // navigate(`/admin/artifacts/${data.id}`);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSyncing(null);
        }
    };

    return (
        <div>
            <Breadcrumbs items={[{ label: 'Printful' }]} />
            
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 mb-1">Printful Sync</h1>
                    <p className="text-sm text-gray-500">Sync products from your Printful store</p>
                </div>
                <button
                    onClick={() => navigate('/admin/printful/create')}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium text-sm shadow-sm"
                >
                    <Plus size={18} />
                    Create New Product
                </button>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg border border-red-200 flex items-center gap-2">
                    <span className="font-medium">Error:</span>
                    <span>{error}</span>
                </div>
            )}

            {loading ? (
                <SkeletonLoader type="card" rows={6} />
            ) : products.length === 0 ? (
                <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                    <ShoppingBag className="mx-auto text-gray-300 mb-4" size={48} />
                    <p className="text-gray-500 mb-2">No products found in Printful</p>
                    <p className="text-sm text-gray-400">Check your API key configuration or create a new product</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map(p => (
                        <div key={p.id} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                            {p.thumbnail_url && (
                                <div className="w-full h-48 bg-gray-100 overflow-hidden">
                                    <img src={p.thumbnail_url} alt={p.name} className="w-full h-full object-cover" />
                                </div>
                            )}
                            <div className="p-5 flex-grow">
                                <h3 className="font-semibold text-lg mb-2 text-gray-900">{p.name}</h3>
                                <div className="space-y-1 text-sm text-gray-600">
                                    <p className="font-mono text-xs">ID: {p.id}</p>
                                    <p>{p.variants_count || 0} variant{p.variants_count !== 1 ? 's' : ''}</p>
                                </div>
                            </div>
                            <div className="p-5 pt-0">
                                <button
                                    onClick={() => handleSync(p.id)}
                                    disabled={syncing === p.id}
                                    className={`w-full py-2.5 rounded-md font-medium text-sm transition-colors ${
                                        syncing === p.id
                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                                    }`}
                                >
                                    {syncing === p.id ? 'Syncing...' : 'Sync to Store'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default PrintfulSync;
