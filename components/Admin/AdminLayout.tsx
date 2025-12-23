import React, { useEffect, useState, useRef } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, FileText, ShoppingBag, LogOut, ExternalLink, Settings, Search, Bell, ChevronDown, User } from 'lucide-react';

const AdminLayout: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [showAccountMenu, setShowAccountMenu] = useState(false);
    const accountMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        if (!token) {
            navigate('/admin/login');
        }
    }, [navigate]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
                setShowAccountMenu(false);
            }
        };

        if (showAccountMenu) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showAccountMenu]);

    const handleLogout = () => {
        localStorage.removeItem('admin_token');
        navigate('/admin/login');
    };

    const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

    const navItems = [
        { path: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
        { path: '/admin/artifacts', label: 'Products', icon: Package },
        { path: '/admin/posts', label: 'Posts', icon: FileText },
        { path: '/admin/printful-sync', label: 'Printful', icon: ShoppingBag },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
            {/* Top Navigation Bar */}
            <header className="bg-white border-b border-gray-200 fixed top-0 left-0 right-0 z-50 h-16 shadow-sm">
                <div className="flex items-center justify-between h-full px-6">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-2">
                            <h1 className="text-lg font-semibold text-gray-900 tracking-tight">MeowAcc</h1>
                            <span className="text-xs text-gray-500 font-normal">Admin</span>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-4 flex-1 max-w-2xl mx-8">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search products, posts, and more..."
                                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors relative">
                            <Bell size={20} />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full border border-white"></span>
                        </button>
                        
                        <div className="relative" ref={accountMenuRef}>
                            <button
                                onClick={() => setShowAccountMenu(!showAccountMenu)}
                                className="flex items-center gap-2 px-2 py-1.5 text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                            >
                                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-sm">
                                    <User size={16} className="text-white" />
                                </div>
                                <ChevronDown size={16} className={`text-gray-400 transition-transform ${showAccountMenu ? 'rotate-180' : ''}`} />
                            </button>
                            
                            {showAccountMenu && (
                                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50">
                                    <div className="px-4 py-3 border-b border-gray-100">
                                        <p className="text-sm font-medium text-gray-900">Admin User</p>
                                        <p className="text-xs text-gray-500 mt-0.5">admin@meowacc.com</p>
                                    </div>
                                    <Link
                                        to="/"
                                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                        onClick={() => setShowAccountMenu(false)}
                                    >
                                        <ExternalLink size={16} className="text-gray-400" />
                                        <span>View Store</span>
                                    </Link>
                                    <button
                                        onClick={() => {
                                            setShowAccountMenu(false);
                                            handleLogout();
                                        }}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                    >
                                        <LogOut size={16} />
                                        <span>Logout</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex pt-16">
                {/* Sidebar */}
                <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-[calc(100vh-4rem)]">
                    <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const active = item.exact 
                                ? location.pathname === item.path 
                                : isActive(item.path);
                            
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
                                        active
                                            ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-600'
                                            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                                    }`}
                                >
                                    <Icon size={18} className={active ? 'text-blue-600' : 'text-gray-500'} />
                                    <span className={active ? 'font-semibold' : ''}>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="p-2 border-t border-gray-100">
                        <Link
                            to="/admin/printful/create"
                            className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                        >
                            <Settings size={18} className="text-gray-500" />
                            <span>Create Product</span>
                        </Link>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 ml-64 p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
