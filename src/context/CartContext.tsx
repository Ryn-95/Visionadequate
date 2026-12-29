"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { products, type Product } from '@/data/products';

interface CartItem extends Product {
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('vision_adequate_cart');
    if (savedCart) {
      try {
        const saved: CartItem[] = JSON.parse(savedCart);
        setItems(saved.flatMap(({ id, quantity }) => {
          const product = products.find(p => p.id === id);
          return product && Number.isSafeInteger(quantity) && quantity > 0
            ? [{ ...product, quantity }] : [];
        }));
      } catch (e) {
        console.error('Failed to parse cart', e);
      }
    }
    setLoaded(true);
  }, []);

  // Save to localStorage when items change
  useEffect(() => {
    if (loaded) localStorage.setItem('vision_adequate_cart', JSON.stringify(items));
  }, [items, loaded]);

  const addItem = (product: Product) => {
    setItems(currentItems => {
      const existing = currentItems.find(item => item.id === product.id);
      if (existing) {
        return currentItems.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...currentItems, { ...product, quantity: 1 }];
    });
  };

  const removeItem = (productId: string) => {
    setItems(currentItems => currentItems.filter(item => item.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };


  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
