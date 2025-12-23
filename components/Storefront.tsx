import React, { useState, useEffect } from 'react';
import Header from './Header';
import ProductCard from './ProductCard';
import CartSidebar from './CartSidebar';
import AIStylist from './AIStylist';
import Blog from './Blog';
import Footer from './Footer';
import ProductDetails from './ProductDetails';
import { api } from '../services/api';
import { Product, CartItem, Category } from '../types';

// Simple view types for SPA navigation without Router
type View = 'home' | 'product_details' | 'blog';

const Storefront: React.FC = () => {
    const [currentView, setCurrentView] = useState<View>('home');
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [activeCategory, setActiveCategory] = useState<string>('All');

    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProducts = async () => {
            setIsLoading(true);
            try {
                const data = await api.get('/api/artifacts?kind=product');
                // Map backend fields to frontend aliases for compatibility
                const mappedProducts = data.map((p: any) => ({
                    ...p,
                    name: p.title,
                    price: (p.price_cents || 0) / 100,
                    description: p.excerpt || p.summary || ''
                }));
                setProducts(mappedProducts);
            } catch (err: any) {
                console.error('Failed to fetch products:', err);
                setError('Failed to load products. Please try again later.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const addToCart = (product: Product, quantity: number = 1) => {
        setCartItems(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
                );
            }
            return [...prev, { ...product, quantity }];
        });
        setIsCartOpen(true);
    };

    const updateQuantity = (id: string, delta: number) => {
        setCartItems(prev => prev.map(item => {
            if (item.id === id) {
                return { ...item, quantity: Math.max(1, item.quantity + delta) };
            }
            return item;
        }));
    };

    const removeItem = (id: string) => {
        setCartItems(prev => prev.filter(item => item.id !== id));
    };

    const handleProductClick = (product: Product) => {
        setSelectedProduct(product);
        setCurrentView('product_details');
        window.scrollTo(0, 0);
    };

    const handleHomeClick = () => {
        setCurrentView('home');
        setSelectedProduct(null);
        window.scrollTo(0, 0);
    };

    const handleBlogClick = () => {
        setCurrentView('blog');
        setSelectedProduct(null);
        window.scrollTo(0, 0);
    };

    const categories = ['All', ...Object.values(Category)];
    const filteredProducts = activeCategory === 'All'
        ? products
        : products.filter(p => p.category === activeCategory);

    const cartItemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

    return (
        <div className="min-h-screen bg-pastel-cream text-stone-800 font-sans selection:bg-rose-200 flex flex-col">
            <Header
                cartItemCount={cartItemCount}
                onCartClick={() => setIsCartOpen(true)}
                onHomeClick={handleHomeClick}
                onBlogClick={handleBlogClick}
            />

            <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* VIEW: HOME */}
                {currentView === 'home' && (
                    <div className="space-y-12 animate-in fade-in duration-500">
                        {/* Hero Section */}
                        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-pastel-pink to-pastel-purple h-[400px] flex items-center justify-center text-center px-4">
                            <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px]"></div>
                            <div className="relative z-10 max-w-2xl space-y-6">
                                <span className="inline-block px-4 py-1 rounded-full bg-white/60 backdrop-blur-md text-stone-600 text-sm font-medium tracking-wide">
                                    NEW SEASON ESSENTIALS
                                </span>
                                <h2 className="text-5xl md:text-7xl font-serif font-bold text-stone-800 leading-tight">
                                    Soft Living,<br />Bold Style.
                                </h2>
                                <p className="text-lg text-stone-700 max-w-lg mx-auto">
                                    Discover our curated collection of ethically crafted home goods and accessories in soothing palettes.
                                </p>
                                <button
                                    onClick={() => {
                                        const el = document.getElementById('shop-section');
                                        el?.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                    className="px-8 py-3 bg-stone-900 text-white rounded-full font-medium hover:bg-stone-800 hover:scale-105 transition-all duration-300"
                                >
                                    Shop Collection
                                </button>
                            </div>
                            {/* Decorative circles */}
                            <div className="absolute -top-20 -left-20 w-64 h-64 bg-pastel-yellow rounded-full blur-3xl opacity-50"></div>
                            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-pastel-blue rounded-full blur-3xl opacity-50"></div>
                        </div>

                        {/* Category Filter */}
                        <div id="shop-section" className="flex flex-wrap justify-center gap-4 py-8 sticky top-20 z-30 bg-pastel-cream/80 backdrop-blur-sm py-4 -mx-4 px-4 sm:mx-0 sm:px-0">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeCategory === cat
                                        ? 'bg-stone-800 text-white shadow-lg shadow-stone-300 transform scale-105'
                                        : 'bg-white text-stone-600 hover:bg-stone-100 hover:shadow-md'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        {/* Product Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 pb-20">
                            {isLoading ? (
                                Array.from({ length: 6 }).map((_, i) => (
                                    <div key={i} className="aspect-[4/5] bg-stone-100 animate-pulse rounded-2xl" />
                                ))
                            ) : error ? (
                                <div className="col-span-full py-20 text-center space-y-4">
                                    <p className="text-stone-500">{error}</p>
                                    <button
                                        onClick={() => window.location.reload()}
                                        className="text-rose-500 font-medium border-b border-rose-500"
                                    >
                                        Try again
                                    </button>
                                </div>
                            ) : (
                                filteredProducts.map(product => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        onAddToCart={(p) => addToCart(p, 1)}
                                        onClick={handleProductClick}
                                    />
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* VIEW: PRODUCT DETAILS */}
                {currentView === 'product_details' && selectedProduct && (
                    <ProductDetails
                        product={selectedProduct}
                        allProducts={products}
                        onAddToCart={addToCart}
                        onBack={handleHomeClick}
                        onProductClick={handleProductClick}
                    />
                )}

                {/* VIEW: BLOG */}
                {currentView === 'blog' && <Blog />}

            </main>

            <Footer />

            <CartSidebar
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                items={cartItems}
                onUpdateQuantity={updateQuantity}
                onRemoveItem={removeItem}
            />

            <AIStylist />
        </div>
    );
};

export default Storefront;
