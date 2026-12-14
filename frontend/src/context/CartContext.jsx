import React, { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('oa_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [coupon, setCoupon] = useState(null);

  useEffect(() => {
    localStorage.setItem('oa_cart', JSON.stringify(items));
  }, [items]);

  const addItem = (product, quantity = 1, selectedOptions = [], specialInstructions = '') => {
    const optionIds = selectedOptions.map((o) => o.id).sort((a, b) => a - b);
    const key = `${product.id}-${optionIds.join(',')}-${specialInstructions.trim()}`;
    const optionsTotal = selectedOptions.reduce((sum, o) => sum + Number(o.price_modifier || 0), 0);

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + quantity } : i));
      }
      return [
        ...prev,
        {
          key,
          product_id: product.id,
          slug: product.slug,
          name_it: product.name_it,
          name_en: product.name_en,
          image: product.image,
          unit_price: Number(product.price),
          options_total: optionsTotal,
          selected_options: selectedOptions,
          option_value_ids: optionIds,
          special_instructions: specialInstructions,
          quantity,
        },
      ];
    });
  };

  const updateQuantity = (key, quantity) => {
    if (quantity <= 0) {
      removeItem(key);
      return;
    }
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, quantity } : i)));
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
  };

  const subtotal = items.reduce(
    (sum, item) => sum + (item.unit_price + item.options_total) * item.quantity,
    0
  );

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        coupon,
        setCoupon,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
