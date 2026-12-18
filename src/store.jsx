import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { buildSeed, LIBRARY } from './data';
import { quote } from './quote';

const KEY = 'dripstars-demo-v1';
const Ctx = createContext(null);

export function useStore() {
  return useContext(Ctx);
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.v === 1 && Array.isArray(parsed.products) && Array.isArray(parsed.drops)) {
        return parsed;
      }
    }
  } catch {
    /* fresh seed */
  }
  return buildSeed();
}

function imageFromSrc(src, alt) {
  const plate = /zip-|vest-|tee-|post-02|post-01|post-00/.test(src);
  return {
    src,
    alt,
    fit: plate ? 'contain' : 'cover',
    bg: /post-02/.test(src) ? '#d8d3cb' : plate ? '#eceae6' : '#0c0c0e',
    pos: 'center 20%',
  };
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef(state);
  ref.current = state;

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === KEY && event.newValue) {
        try {
          setState(JSON.parse(event.newValue));
        } catch {
          /* ignore */
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const api = {
    ...state,
    cartOpen,
    menuOpen,
    quote: quote(state),
    library: LIBRARY,
    openCart: () => setCartOpen(true),
    closeCart: () => setCartOpen(false),
    openMenu: () => setMenuOpen(true),
    closeMenu: () => setMenuOpen(false),
    setCoupon: (coupon) => setState((current) => ({ ...current, coupon })),
    setShipping: (shipping) => setState((current) => ({ ...current, shipping })),
    addToCart(productId, size) {
      const current = ref.current;
      const product = current.products.find((item) => item.id === productId);
      const drop = current.drops.find((item) => item.id === product?.dropId);
      if (!product || !drop || drop.status !== 'activo' || product.soldOut) return;
      if (!(product.stock?.[size] > 0)) return;
      setState((currentState) => {
        const piece = currentState.products.find((item) => item.id === productId);
        const max = piece?.stock?.[size] || 0;
        if (!max) return currentState;
        const cart = currentState.cart.map((line) => ({ ...line }));
        const index = cart.findIndex((line) => line.productId === productId && line.size === size);
        if (index >= 0) cart[index].qty = Math.min(max, cart[index].qty + 1);
        else cart.push({ productId, size, qty: 1 });
        return { ...currentState, cart };
      });
      setCartOpen(true);
    },
    setQty(productId, size, qty) {
      setState((current) => {
        const product = current.products.find((item) => item.id === productId);
        const max = product?.stock?.[size] || 0;
        const nextQty = Math.max(0, Math.min(max, qty));
        const cart = current.cart
          .map((line) =>
            line.productId === productId && line.size === size ? { ...line, qty: nextQty } : line,
          )
          .filter((line) => line.qty > 0);
        return { ...current, cart };
      });
    },
    removeLine(productId, size) {
      setState((current) => ({
        ...current,
        cart: current.cart.filter((line) => !(line.productId === productId && line.size === size)),
      }));
    },
    updateProduct(id, patch) {
      setState((current) => ({
        ...current,
        products: current.products.map((product) => (product.id === id ? { ...product, ...patch } : product)),
      }));
    },
    updateDrop(id, patch) {
      setState((current) => ({
        ...current,
        drops: current.drops.map((drop) => (drop.id === id ? { ...drop, ...patch } : drop)),
      }));
    },
    addProduct(draft) {
      const image = imageFromSrc(draft.src, draft.name);
      const product = {
        id: `p${Date.now()}`,
        sku: `DS-${String(Date.now()).slice(-4)}`,
        name: draft.name.trim(),
        dropId: draft.dropId,
        category: draft.category,
        price: Math.max(0, Math.round(Number(draft.price) || 0)),
        spec: 'Corte oversize',
        description: draft.description?.trim() || 'Pieza nueva de la casa.',
        soldOut: false,
        stock: { S: 2, M: 2, L: 2, XL: 2 },
        images: [image],
      };
      setState((current) => ({ ...current, products: [...current.products, product] }));
    },
    addDrop(draft) {
      const drop = {
        id: `d${Date.now()}`,
        code: draft.code.trim(),
        name: draft.name.trim(),
        status: 'activo',
        description: draft.description?.trim() || 'Drop nuevo.',
      };
      setState((current) => ({ ...current, drops: [...current.drops, drop] }));
    },
    setStatus(id, status) {
      setState((current) => ({
        ...current,
        orders: current.orders.map((order) => (order.id === id ? { ...order, status } : order)),
      }));
    },
    placeOrder({ customer, payment, method }) {
      const current = ref.current;
      const priced = quote(current);
      if (!priced.lines.length) return null;
      const number = `DS-${current.seq}`;
      const order = {
        id: number,
        number,
        createdAt: new Date().toISOString(),
        customer,
        payment,
        shippingMethod: current.shipping,
        lines: priced.lines.map((line) => ({
          name: line.name,
          size: line.size,
          qty: line.qty,
          price: line.price,
          productId: line.productId,
        })),
        subtotal: priced.subtotal,
        discount: priced.discount,
        shipping: priced.ship,
        total: priced.total,
        status: method === 'whatsapp' ? 'Pendiente' : 'Pagado',
      };
      const products = current.products.map((product) => {
        const takes = priced.lines.filter((line) => line.productId === product.id);
        if (!takes.length) return product;
        const stock = { ...product.stock };
        for (const take of takes) stock[take.size] = Math.max(0, (stock[take.size] || 0) - take.qty);
        return { ...product, stock };
      });
      setState({
        ...current,
        seq: current.seq + 1,
        products,
        orders: [order, ...current.orders],
        cart: [],
        coupon: '',
      });
      setCartOpen(false);
      return order;
    },
    reset() {
      setState(buildSeed());
      setCartOpen(false);
    },
  };

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
