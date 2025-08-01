import React from 'react';
import { X, Star, ShoppingCart, Minus, Plus } from 'lucide-react';
import { Product } from '../lib/supabase';
import { useCart } from '../hooks/useCart';
import { useAuthContext } from '../contexts/AuthContext';

interface ProductDetailProps {
  product: Product;
  onClose: () => void;
}

export function ProductDetail({ product, onClose }: ProductDetailProps) {
  const { addToCart, updateQuantity, cartItems } = useCart();
  const { user } = useAuthContext();
  const cartItem = cartItems.find(item => item.product_id === product.id);
  const quantity = cartItem?.quantity || 0;

  const handleAddToCart = () => {
    if (user) {
      addToCart(product.id);
    } else {
      alert('Please sign in to add items to cart');
    }
  };

  const handleQuantityChange = (newQuantity: number) => {
    if (cartItem) {
      updateQuantity(cartItem.id, newQuantity);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-screen overflow-y-auto">
        <div className="relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 shadow-md hover:shadow-lg transition-shadow"
          >
            <X size={24} />
          </button>
          
          <div className="grid md:grid-cols-2 gap-8 p-6">
            {/* Product Image */}
            <div className="relative">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-96 object-cover rounded-lg"
              />
              <div className="absolute top-4 left-4">
                <span className="bg-blue-600 text-white text-sm px-3 py-1 rounded-full">
                  {product.category}
                </span>
              </div>
            </div>
            
            {/* Product Info */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  {product.name}
                </h1>
                
                <div className="flex items-center mb-4">
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        size={20}
                        className={index < Math.floor(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}
                      />
                    ))}
                  </div>
                  <span className="text-lg text-gray-600 ml-3">
                    {product.rating} ({product.reviews} reviews)
                  </span>
                </div>
                
                <p className="text-4xl font-bold text-gray-900 mb-6">
                  ${product.price}
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600 leading-relaxed">
                  {product.description}
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Features</h3>
                <ul className="space-y-2 text-gray-600">
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                    Premium quality materials
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                    Fast shipping available
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                    30-day return policy
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                    Customer support included
                  </li>
                </ul>
              </div>
              
              <div className="flex items-center space-x-4">
                {quantity > 0 ? (
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center border border-gray-300 rounded-md">
                      <button
                        onClick={() => handleQuantityChange(quantity - 1)}
                        className="p-2 hover:bg-gray-100 transition-colors"
                      >
                        <Minus size={18} />
                      </button>
                      <span className="px-4 py-2 text-lg font-medium">{quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(quantity + 1)}
                        className="p-2 hover:bg-gray-100 transition-colors"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                    <span className="text-gray-600">in cart</span>
                  </div>
                ) : (
                  <button
                    onClick={handleAddToCart}
                    className="bg-blue-600 text-white px-8 py-3 rounded-md hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-3 text-lg font-medium"
                  >
                    <ShoppingCart size={20} />
                    <span>Add to Cart</span>
                  </button>
                )}
              </div>
              
              <div className="border-t pt-6">
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>
                    <strong>Free Shipping:</strong> Orders over $50
                  </div>
                  <div>
                    <strong>Delivery:</strong> 2-5 business days
                  </div>
                  <div>
                    <strong>Returns:</strong> 30-day policy
                  </div>
                  <div>
                    <strong>Warranty:</strong> 1 year included
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}