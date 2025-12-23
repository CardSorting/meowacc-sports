import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Product } from '../../types';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Search, Package, DollarSign, Filter } from 'lucide-react';
import Breadcrumbs from './Breadcrumbs';
import SkeletonLoader from './SkeletonLoader';

const ArtifactList: React.FC = () => {
    const [artifacts, setArtifacts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    const fetchArtifacts = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/artifacts?limit=100&status=published');
            setArtifacts(res);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchArtifacts();
    }, []);

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            const token = localStorage.getItem('admin_token');
            const res = await fetch(`http://localhost:3001/admin/artifacts/${id}`, {
                method: 'DELETE',
                headers: { 'X-Admin-Token': token || '' }
            });
            if (!res.ok) throw new Error("Failed to delete");
            fetchArtifacts();
        } catch (err) {
            alert('Error deleting product');
        }
    };

    const filteredArtifacts = artifacts.filter(artifact => {
        const matchesSearch = artifact.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            artifact.id.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || artifact.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div>
            <Breadcrumbs items={[{ label: 'Products' }]} />
            
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-900 mb-1">Products</h1>
                    <p className="text-sm text-gray-500">Manage your store products and inventory</p>
                </div>
                <Link
                    to="/admin/artifacts/new"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium text-sm shadow-sm"
                >
                    <Plus size={18} />
                    Add Product
                </Link>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm mb-6">
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm text-gray-900 placeholder-gray-400"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-3 py-2.5 bg-white border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm font-medium text-gray-700"
                            >
                                <option value="all">All status</option>
                                <option value="published">Published</option>
                                <option value="draft">Draft</option>
                                <option value="archived">Archived</option>
                            </select>
                            <button className="inline-flex items-center gap-2 px-3 py-2.5 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700">
                                <Filter size={16} />
                                More filters
                            </button>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="p-8">
                        <SkeletonLoader type="table" rows={5} />
                    </div>
                ) : filteredArtifacts.length === 0 ? (
                    <div className="p-12 text-center">
                        <Package className="mx-auto text-gray-300 mb-4" size={48} />
                        <p className="text-gray-500 mb-2">
                            {searchQuery ? 'No products found matching your search' : 'No products found'}
                        </p>
                        {!searchQuery && (
                            <Link
                                to="/admin/artifacts/new"
                                className="inline-flex items-center gap-2 text-gray-900 hover:text-gray-700 font-medium text-sm mt-2"
                            >
                                <Plus size={16} />
                                Create your first product
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                        Product
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                        ID
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                        Price
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredArtifacts.map(a => (
                                    <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-medium text-gray-900">{a.title}</div>
                                            {a.subtitle && (
                                                <div className="text-sm text-gray-500 mt-1">{a.subtitle}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <code className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                                {a.id}
                                            </code>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${
                                                    a.status === 'published'
                                                        ? 'bg-green-50 text-green-700 border border-green-200'
                                                        : a.status === 'draft'
                                                        ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                                                        : 'bg-gray-50 text-gray-700 border border-gray-200'
                                                }`}
                                            >
                                                {a.status === 'published' ? 'Published' : a.status === 'draft' ? 'Draft' : 'Archived'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-1 text-gray-900 font-medium">
                                                <DollarSign size={16} className="text-gray-500" />
                                                {((a as any).price_cents / 100).toFixed(2)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    to={`/admin/artifacts/${a.id}`}
                                                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit size={16} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(a.id)}
                                                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ArtifactList;
