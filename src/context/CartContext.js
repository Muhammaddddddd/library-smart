import { createContext, useContext, useEffect, useState } from "react";

const CART_KEY = "sl_cart";
const CartContext = createContext(null);

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  // keep localStorage in sync with the cart state
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  function isInCart(id) {
    return items.some((i) => i.id === id);
  }

  // returns true if added, false if refused (no copies left or already in cart)
  function addToCart(book) {
    if (book.copiesAvailable < 1 || isInCart(book.id)) return false;
    setItems([
      ...items,
      { id: book.id, title: book.title, author: book.author, coverImage: book.coverImage },
    ]);
    return true;
  }

  function removeFromCart(id) {
    setItems(items.filter((i) => i.id !== id));
  }

  function clearCart() {
    setItems([]);
  }

  return (
    <CartContext.Provider value={{ items, isInCart, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}