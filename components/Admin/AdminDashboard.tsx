import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, FileText, ShoppingBag, Plus, ArrowRight, TrendingUp } from 'lucide-react';
import { api } from '../../services/api';
import Breadcrumbs from './Breadcrumbs';

const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState({
        products: 0,
        posts: 0,
        printful: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [products, posts] = await Promise.all([
                    api.get('/api/artifacts?limit=1&status=published').catch(() => []),
                    api.get('/api/posts?limit=1&status=published').catch(() => [])
                ]);
                setStats({
                    products: Array.isArray(products) ? products.length : 0,
                    posts: Array.isArray(posts) ? posts.length : 0,
                    printful: 0
                });
            } catch (err) {
                console.error('Failed to fetch stats', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const quickActions = [
        {
            title: 'Products',
            description: 'Manage your store products',
            icon: Package,
            link: '/admin/artifacts',
            color: 'bg-blue-50 border-blue-200',
            iconColor: 'text-blue-600',
            bgIconColor: 'bg-blue-100'
        },
        {
            title: 'Posts',
            description: 'Manage blog content',
            icon: FileText,
            link: '/admin/posts',
            color: 'bg-purple-50 border-purple-200',
            iconColor: 'text-purple-600',
            bgIconColor: 'bg-purple-100'
        },
        {
            title: 'Printful',
            description: 'Sync Printful products',
            icon: ShoppingBag,
            link: '/admin/printful-sync',
            color: 'bg-green-50 border-green-200',
            iconColor: 'text-green-600',
            bgIconColor: 'bg-green-100'
        },
        {
            title: 'Create Product',
            description: 'Create from templates',
            icon: Plus,
            link: '/admin/printful/create',
            color: 'bg-orange-50 border-orange-200',
            iconColor: 'text-orange-600',
            bgIconColor: 'bg-orange-100'
        },
    ];

    return (
        <div>
            <Breadcrumbs items={[{ label: 'Dashboard' }]} />
            
            <div className="mb-8">
                <h1 className="text-2xl font-semibold text-gray-900 mb-1">Dashboard</h1>
                <p className="text-sm text-gray-500">Overview of your store</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                        <div className="p-2.5 bg-blue-50 rounded-md">
                            <Package className="text-blue-600" size={20} />
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide font-medium">Total Products</p>
                    <p className="text-2xl font-semibold text-gray-900">
                        {loading ? '...' : stats.products}
                    </p>
                </div>
                
                <div className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                        <div className="p-2.5 bg-purple-50 rounded-md">
                            <FileText className="text-purple-600" size={20} />
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide font-medium">Published Posts</p>
                    <p className="text-2xl font-semibold text-gray-900">
                        {loading ? '...' : stats.posts}
                    </p>
                </div>
                
                <div className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                        <div className="p-2.5 bg-green-50 rounded-md">
                            <ShoppingBag className="text-green-600" size={20} />
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide font-medium">Printful Products</p>
                    <p className="text-2xl font-semibold text-gray-900">
                        {loading ? '...' : stats.printful}
                    </p>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="mb-8">
                <h2 className="text-sm font-semibold text-gray-900 mb-4 uppercase tracking-wide">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {quickActions.map((action) => {
                        const Icon = action.icon;
                        return (
                            <Link
                                key={action.link}
                                to={action.link}
                                className={`group block p-5 bg-white rounded-lg border ${action.color} hover:shadow-md transition-all duration-200`}
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className={`p-2.5 rounded-md ${action.bgIconColor}`}>
                                        <Icon size={20} className={action.iconColor} />
                                    </div>
                                    <ArrowRight size={18} className={`${action.iconColor} opacity-0 group-hover:opacity-100 transition-opacity`} />
                                </div>
                                <h3 className="text-sm font-semibold text-gray-900 mb-1">{action.title}</h3>
                                <p className="text-xs text-gray-600">{action.description}</p>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
