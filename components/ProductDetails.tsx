import React, { useState } from 'react';
import { ArrowLeft, Star, Minus, Plus, ChevronDown, Share2, Heart } from 'lucide-react';
import { Product } from '../types';
import ProductCard from './ProductCard';

interface ProductDetailsProps {
  product: Product;
  allProducts: Product[];
  onAddToCart: (product: Product, quantity: number) => void;
  onBack: () => void;
  onProductClick: (product: Product) => void;
}

const ProductDetails: React.FC<ProductDetailsProps> = ({ product, allProducts, onAddToCart, onBack, onProductClick }) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [expandedSection, setExpandedSection] = useState<string | null>('description');

  // Gallery images
  const images = product.images && product.images.length > 0
    ? product.images
    : [product.image || 'https://via.placeholder.com/800'];

  const handleAddToCart = () => {
    onAddToCart(product, quantity);
  };

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  // Get related products (exclude current)
  const relatedProducts = allProducts.filter(p => p.id !== product.id).slice(0, 3);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Breadcrumb / Back */}
      <nav className="flex items-center gap-2 text-sm text-stone-500 mb-8">
        <button onClick={onBack} className="hover:text-stone-900 transition-colors flex items-center gap-1">
          <ArrowLeft size={16} /> Back
        </button>
        <span>/</span>
        <span className="uppercase tracking-wide">{product.category}</span>
        <span>/</span>
        <span className="text-stone-900 font-medium truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 mb-24">

        {/* Left Column: Gallery */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className={`aspect-square w-full rounded-3xl overflow-hidden bg-stone-100 ${product.color}`}>
            <img
              src={images[selectedImage]}
              alt={product.name}
              className="w-full h-full object-cover mix-blend-multiply cursor-zoom-in transition-transform duration-500 hover:scale-105"
            />
          </div>
          {/* Thumbnails */}
          <div className="grid grid-cols-4 gap-4">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={`aspect-square rounded-xl overflow-hidden bg-stone-50 border-2 transition-all ${selectedImage === idx ? 'border-stone-800 opacity-100' : 'border-transparent opacity-70 hover:opacity-100'}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover mix-blend-multiply" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Info (Sticky) */}
        <div className="lg:sticky lg:top-24 h-fit space-y-8">

          {/* Header */}
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-4xl md:text-5xl font-serif font-bold text-stone-800 leading-tight">
                  {product.name}
                </h1>
                <div className="flex items-center gap-4 mt-3">
                  <span className={`text-2xl font-medium ${product.textColor}`}>${product.price.toFixed(2)}</span>
                  <div className="flex items-center gap-1">
                    <div className="flex text-yellow-400">
                      {[1, 2, 3, 4, 5].map(i => <Star key={i} size={16} fill="currentColor" />)}
                    </div>
                    <span className="text-sm text-stone-400 underline decoration-stone-300 underline-offset-4 cursor-pointer hover:text-stone-600">(42 reviews)</span>
                  </div>
                </div>
              </div>
              <button className="p-3 rounded-full bg-white border border-stone-200 text-stone-400 hover:text-red-400 hover:bg-red-50 transition-colors">
                <Heart size={20} />
              </button>
            </div>
          </div>

          <div className="w-full h-px bg-stone-100" />

          {/* Variants (Mock) */}
          <div className="space-y-4">
            <span className="text-sm font-bold text-stone-800 uppercase tracking-wide">Color</span>
            <div className="flex gap-3">
              {['bg-stone-200', 'bg-rose-200', 'bg-blue-200', 'bg-green-200'].map((c, i) => (
                <button
                  key={i}
                  className={`w-10 h-10 rounded-full ${c} border-2 ${i === 0 ? 'border-stone-800' : 'border-transparent hover:border-stone-300'} transition-all`}
                  aria-label="Select color"
                />
              ))}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-4 pt-4">
            <div className="flex gap-4">
              {/* Quantity */}
              <div className="flex items-center justify-between w-32 px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="text-stone-400 hover:text-stone-800 transition-colors"
                >
                  <Minus size={18} />
                </button>
                <span className="font-semibold text-stone-800">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="text-stone-400 hover:text-stone-800 transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>

              {/* Add to Cart */}
              <button
                onClick={handleAddToCart}
                className="flex-1 py-3 bg-stone-900 text-white rounded-2xl font-bold text-lg hover:bg-stone-800 hover:scale-[1.01] transition-all shadow-xl shadow-stone-200 flex items-center justify-center gap-2"
              >
                Add to Bag - ${(product.price * quantity).toFixed(2)}
              </button>
            </div>

            <button className="w-full py-3 bg-white border-2 border-stone-900 text-stone-900 rounded-2xl font-bold text-lg hover:bg-stone-50 transition-colors">
              Buy it Now
            </button>
          </div>

          {/* Info Sections */}
          <div className="space-y-0 pt-6 divide-y divide-stone-100 border-t border-stone-100">

            {/* Description */}
            <div className="py-4">
              <button
                onClick={() => toggleSection('description')}
                className="flex justify-between items-center w-full text-left font-serif font-semibold text-lg text-stone-800 group"
              >
                <span>Description</span>
                <ChevronDown size={20} className={`transform transition-transform duration-300 ${expandedSection === 'description' ? 'rotate-180' : ''}`} />
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${expandedSection === 'description' ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                <p className="text-stone-600 leading-relaxed">
                  {product.description}
                </p>
                <p className="text-stone-600 leading-relaxed mt-4">
                  Crafted with care and designed to bring a sense of tranquility to your space. Each piece is unique and sustainably sourced.
                </p>
              </div>
            </div>

            {/* Shipping */}
            <div className="py-4">
              <button
                onClick={() => toggleSection('shipping')}
                className="flex justify-between items-center w-full text-left font-serif font-semibold text-lg text-stone-800 group"
              >
                <span>Shipping & Returns</span>
                <ChevronDown size={20} className={`transform transition-transform duration-300 ${expandedSection === 'shipping' ? 'rotate-180' : ''}`} />
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${expandedSection === 'shipping' ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                <ul className="list-disc list-inside text-stone-600 space-y-1">
                  <li>Free standard shipping on orders over $100</li>
                  <li>30-day return policy</li>
                  <li>Sustainably packaged</li>
                </ul>
              </div>
            </div>

            {/* Dimensions */}
            <div className="py-4">
              <button
                onClick={() => toggleSection('dimensions')}
                className="flex justify-between items-center w-full text-left font-serif font-semibold text-lg text-stone-800 group"
              >
                <span>Dimensions & Care</span>
                <ChevronDown size={20} className={`transform transition-transform duration-300 ${expandedSection === 'dimensions' ? 'rotate-180' : ''}`} />
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${expandedSection === 'dimensions' ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                <p className="text-stone-600">
                  Wipe clean with a soft, dry cloth. Avoid harsh chemicals.
                </p>
              </div>
            </div>
          </div>

          {/* Social Share */}
          <div className="flex items-center justify-center gap-4 pt-4">
            <span className="text-xs font-bold uppercase tracking-widest text-stone-400">Share</span>
            <button className="p-2 rounded-full hover:bg-stone-100 transition-colors text-stone-500"><Share2 size={18} /></button>
          </div>

        </div>
      </div>

      {/* Related Products */}
      <div className="border-t border-stone-100 pt-16">
        <h2 className="text-2xl font-serif font-bold text-stone-800 mb-8">You Might Also Like</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {relatedProducts.map(p => (
            <ProductCard
              key={p.id}
              product={p}
              onAddToCart={(prod) => onAddToCart(prod, 1)}
              onClick={onProductClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;