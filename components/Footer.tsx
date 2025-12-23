import React from 'react';
import { Instagram, Facebook, Twitter, Mail } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-stone-100 pt-16 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="text-2xl font-serif font-bold text-stone-800">Pastel Haven</h3>
            <p className="text-stone-500 text-sm leading-relaxed">
              Curating calm, aesthetic essentials for a softer life. Ethically crafted and color-coordinated to bring joy to your everyday.
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="#" className="text-stone-400 hover:text-rose-400 transition-colors"><Instagram size={20} /></a>
              <a href="#" className="text-stone-400 hover:text-rose-400 transition-colors"><Facebook size={20} /></a>
              <a href="#" className="text-stone-400 hover:text-rose-400 transition-colors"><Twitter size={20} /></a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-serif font-semibold text-stone-800 mb-4">Shop</h4>
            <ul className="space-y-3 text-sm text-stone-500">
              <li><a href="#" className="hover:text-stone-800 transition-colors">New Arrivals</a></li>
              <li><a href="#" className="hover:text-stone-800 transition-colors">Home Decor</a></li>
              <li><a href="#" className="hover:text-stone-800 transition-colors">Stationery</a></li>
              <li><a href="#" className="hover:text-stone-800 transition-colors">Beauty & Self Care</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-serif font-semibold text-stone-800 mb-4">Company</h4>
            <ul className="space-y-3 text-sm text-stone-500">
              <li><a href="#" className="hover:text-stone-800 transition-colors">Our Story</a></li>
              <li><a href="#" className="hover:text-stone-800 transition-colors">Sustainability</a></li>
              <li><a href="#" className="hover:text-stone-800 transition-colors">The Journal</a></li>
              <li><a href="#" className="hover:text-stone-800 transition-colors">Careers</a></li>
            </ul>
          </div>

           {/* Newsletter (Mini) */}
           <div>
            <h4 className="font-serif font-semibold text-stone-800 mb-4">Stay in the loop</h4>
            <p className="text-stone-500 text-sm mb-4">Subscribe for updates and exclusive offers.</p>
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="Email" 
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-rose-300"
              />
              <button className="p-2 bg-stone-800 text-white rounded-lg hover:bg-stone-700 transition-colors">
                <Mail size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-stone-100 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-stone-400">
          <p>© 2024 Pastel Haven. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-stone-600">Privacy Policy</a>
            <a href="#" className="hover:text-stone-600">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;