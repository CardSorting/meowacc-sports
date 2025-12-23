import React from 'react';
import { ShoppingBag, Search, Menu } from 'lucide-react';

interface HeaderProps {
  cartItemCount: number;
  onCartClick: () => void;
  onHomeClick: () => void;
  onBlogClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ cartItemCount, onCartClick, onHomeClick, onBlogClick }) => {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/70 border-b border-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Left: Navigation (Desktop) & Menu (Mobile) */}
          <div className="flex items-center">
            {/* Mobile Menu Trigger */}
            <button className="p-2 text-stone-500 hover:bg-stone-100 rounded-full transition-colors sm:hidden mr-2">
              <Menu size={24} />
            </button>
            
            {/* Desktop Nav Links */}
            <div className="hidden sm:flex items-center space-x-6">
              <button 
                onClick={onHomeClick} 
                className="text-stone-500 hover:text-stone-900 font-medium transition-colors text-sm uppercase tracking-wide"
              >
                Shop
              </button>
              <button 
                onClick={onBlogClick}
                className="text-stone-500 hover:text-stone-900 font-medium transition-colors text-sm uppercase tracking-wide"
              >
                Journal
              </button>
              <div className="w-px h-4 bg-stone-300 mx-2"></div>
              <button className="text-stone-400 hover:text-stone-600 transition-colors">
                <Search size={20} />
              </button>
            </div>
          </div>

          {/* Center: Logo */}
          <div 
            className="flex-shrink-0 cursor-pointer flex flex-col items-center absolute left-1/2 transform -translate-x-1/2" 
            onClick={onHomeClick}
          >
            <h1 className="text-3xl font-serif font-bold text-stone-800 tracking-tight">
              Pastel Haven
            </h1>
            <span className="text-xs text-stone-500 tracking-widest uppercase mt-1 hidden sm:block">
              Curated Calm
            </span>
          </div>

          {/* Right: Cart */}
          <div className="flex items-center">
            <button 
              className="relative p-3 text-stone-600 hover:bg-pastel-pink/50 rounded-full transition-all duration-300 group"
              onClick={onCartClick}
            >
              <ShoppingBag size={24} className="group-hover:text-rose-500 transition-colors" />
              {cartItemCount > 0 && (
                <span className="absolute top-1 right-1 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-rose-400 rounded-full animate-bounce">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;