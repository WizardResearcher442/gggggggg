import { useState, useEffect } from 'react';
import { supabase, CartItem } from '../lib/supabase';
import { useAuth } from './useAuth';

export function useCart() {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchCartItems();
    } else {
      setCartItems([]);
    }
  }, [user]);

  const fetchCartItems = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          *,
          products (*)
        `)
        .eq('user_id', user.id);

      if (error) throw error;
      setCartItems(data || []);
    } catch (error) {
      console.error('Error fetching cart items:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId: string, quantity: number = 1) => {
    if (!user) return { error: 'User not authenticated' };

    try {
      // Check if item already exists in cart
      const { data: existingItem } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .single();

      if (existingItem) {
        // Update quantity
        const { error } = await supabase
          .from('cart_items')
          .update({ 
            quantity: existingItem.quantity + quantity,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingItem.id);

        if (error) throw error;
      } else {
        // Insert new item
        const { error } = await supabase
          .from('cart_items')
          .insert({
            user_id: user.id,
            product_id: productId,
            quantity,
          });

        if (error) throw error;
      }

      await fetchCartItems();
      return { error: null };
    } catch (error) {
      console.error('Error adding to cart:', error);
      return { error: error instanceof Error ? error.message : 'An error occurred' };
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (!user) return { error: 'User not authenticated' };

    try {
      if (quantity <= 0) {
        return await removeFromCart(itemId);
      }

      const { error } = await supabase
        .from('cart_items')
        .update({ 
          quantity,
          updated_at: new Date().toISOString()
        })
        .eq('id', itemId)
        .eq('user_id', user.id);

      if (error) throw error;
      await fetchCartItems();
      return { error: null };
    } catch (error) {
      console.error('Error updating quantity:', error);
      return { error: error instanceof Error ? error.message : 'An error occurred' };
    }
  };

  const removeFromCart = async (itemId: string) => {
    if (!user) return { error: 'User not authenticated' };

    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', itemId)
        .eq('user_id', user.id);

      if (error) throw error;
      await fetchCartItems();
      return { error: null };
    } catch (error) {
      console.error('Error removing from cart:', error);
      return { error: error instanceof Error ? error.message : 'An error occurred' };
    }
  };

  const clearCart = async () => {
    if (!user) return { error: 'User not authenticated' };

    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;
      setCartItems([]);
      return { error: null };
    } catch (error) {
      console.error('Error clearing cart:', error);
      return { error: error instanceof Error ? error.message : 'An error occurred' };
    }
  };

  const total = cartItems.reduce((sum, item) => sum + (item.products.price * item.quantity), 0);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return {
    cartItems,
    loading,
    total,
    itemCount,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    refetch: fetchCartItems,
  };
}