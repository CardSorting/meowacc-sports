import React from 'react';
import { Plus } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onClick: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onClick }) => {
  return (
    <div className="group relative flex flex-col gap-3">
      {/* Image Container */}
      <div 
        className={`relative aspect-[3/4] w-full overflow-hidden rounded-3xl ${product.color} cursor-pointer transition-transform duration-500 hover:scale-[1.02]`}
        onClick={() => onClick(product)}
      >
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover object-center transition-opacity duration-300 group-hover:opacity-90 mix-blend-multiply"
        />
        
        {/* Quick Add Button - Appears on Hover (Desktop) or always visible (Mobile) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(product);
          }}
          className="absolute bottom-4 right-4 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg text-stone-700 hover:bg-stone-800 hover:text-white transition-all duration-300 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
          aria-label="Add to cart"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* Details */}
      <div className="flex justify-between items-start px-1">
        <div onClick={() => onClick(product)} className="cursor-pointer">
          <h3 className="text-lg font-medium text-stone-800 leading-tight group-hover:text-rose-500 transition-colors">
            {product.name}
          </h3>
          <p className="text-sm text-stone-500 mt-1">{product.category}</p>
        </div>
        <p className={`text-lg font-semibold ${product.textColor}`}>
          ${product.price}
        </p>
      </div>
    </div>
  );
};

export default ProductCard;