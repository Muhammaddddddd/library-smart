import { createContext, useContext, useEffect, useState } from "react";
import { getUser } from "../utils/auth";

const CartContext = createContext(null);

// كل يوزر له سلته الخاصة (علشان حسابين على نفس المتصفح ما يشاركوش السلة)
function currentUserId() {
  return getUser()?.id || null;
}

function cartKey(userId) {
  return userId ? `sl_cart_${userId}` : null;
}

function loadCart(userId) {
  const key = cartKey(userId);
  if (!key) return [];
  try {
    const saved = JSON.parse(localStorage.getItem(key)) || [];
    return saved.map((i) => ({ ...i, qty: i.qty || 1 }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    const userId = currentUserId();
    return { userId, items: loadCart(userId) };
  });
  const items = cart.items;

  // نفس الاستخدام القديم: setItems([...]) أو setItems(fn)
  function setItems(next) {
    setCart((c) => ({ ...c, items: typeof next === "function" ? next(c.items) : next }));
  }

  // لما حد يعمل login أو logout نحمّل سلة اليوزر الجديد
  useEffect(() => {
    function sync() {
      const userId = currentUserId();
      setCart((c) => (c.userId === userId ? c : { userId, items: loadCart(userId) }));
    }
    window.addEventListener("auth-changed", sync);
    return () => window.removeEventListener("auth-changed", sync);
  }, []);

  // نحفظ السلة تحت مفتاح اليوزر الحالي
  useEffect(() => {
    const key = cartKey(cart.userId);
    if (key) localStorage.setItem(key, JSON.stringify(cart.items));
  }, [cart]);

  // total number of books in the cart (the number shown in the navbar)
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  function getQty(id) {
    const item = items.find((i) => i.id === id);
    return item ? item.qty : 0;
  }

  function isInCart(id) {
    return getQty(id) > 0;
  }

  // returns true if added, false if there are no more copies to add
  function addToCart(book) {
    const current = getQty(book.id);
    if (current >= book.copiesAvailable) return false;

    if (current === 0) {
      setItems([
        ...items,
        {
          id: book.id,
          title: book.title,
          author: book.author,
          coverImage: book.coverImage,
          qty: 1,
        },
      ]);
    } else {
      setItems(items.map((i) => (i.id === book.id ? { ...i, qty: i.qty + 1 } : i)));
    }
    return true;
  }

  // one less copy; when it reaches 0 the book leaves the cart
  function decreaseQty(id) {
    const current = getQty(id);
    if (current <= 1) {
      setItems(items.filter((i) => i.id !== id));
    } else {
      setItems(items.map((i) => (i.id === id ? { ...i, qty: i.qty - 1 } : i)));
    }
  }

  function removeFromCart(id) {
    setItems(items.filter((i) => i.id !== id));
  }

  // remove several books at once (used after a request is sent)
  function removeItems(ids) {
    setItems(items.filter((i) => !ids.includes(i.id)));
  }

  function clearCart() {
    setItems([]);
  }

  return (
    <CartContext.Provider
      value={{
        items,
        count,
        getQty,
        isInCart,
        addToCart,
        decreaseQty,
        removeFromCart,
        removeItems,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}