export const FREE_FROM = 250000;
export const SHIP_FEE = 15000;
export const SIZES = ['S', 'M', 'L', 'XL'];

export function cop(n) {
  const v = Math.round(Number(n) || 0);
  return '$' + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function totalStock(p) {
  if (!p || p.soldOut) return 0;
  return SIZES.reduce((sum, size) => sum + (p.stock?.[size] || 0), 0);
}

export function bogotaDay(date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function when(iso) {
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function quote(state) {
  const lines = [];
  for (const line of state.cart || []) {
    const product = state.products.find((item) => item.id === line.productId);
    if (!product) continue;
    const max = product.soldOut ? 0 : product.stock?.[line.size] || 0;
    const qty = Math.max(0, Math.min(line.qty, max));
    if (!qty) continue;
    lines.push({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      size: line.size,
      qty,
      price: product.price,
      image: product.images[0],
    });
  }
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const code = String(state.coupon || '').trim();
  const couponOk = code === '444';
  const couponBad = code.length > 0 && !couponOk;
  const discount = couponOk ? Math.round(subtotal * 0.1) : 0;
  const merch = subtotal - discount;
  const ship =
    !lines.length || state.shipping === 'recogida' || merch >= FREE_FROM ? 0 : SHIP_FEE;
  return {
    lines,
    subtotal,
    discount,
    ship,
    merch,
    total: merch + ship,
    couponOk,
    couponBad,
  };
}

export function metrics(state) {
  const paid = state.orders.filter((order) =>
    ['Pagado', 'Enviado', 'Entregado'].includes(order.status),
  );
  const today = bogotaDay(new Date());
  const month = today.slice(0, 7);
  const low = [];
  for (const product of state.products) {
    if (product.soldOut) continue;
    for (const size of SIZES) {
      const n = product.stock?.[size] || 0;
      if (n === 1) low.push({ id: product.id, name: product.name, size, n });
    }
  }
  return {
    revenue: paid.reduce((sum, order) => sum + order.total, 0),
    dayCount: state.orders.filter((order) => bogotaDay(new Date(order.createdAt)) === today).length,
    monthCount: state.orders.filter((order) => bogotaDay(new Date(order.createdAt)).startsWith(month))
      .length,
    low,
    active: state.drops.filter((drop) => drop.status === 'activo').length,
  };
}

export function whatsappHref({ lines, quote: priced, customer, number }) {
  const items = lines
    .map((line) => `· ${line.name} (${line.size}) x${line.qty} — ${cop(line.price * line.qty)}`)
    .join('\n');
  const text = [
    'Hola DRIP STARS, quiero cerrar este pedido.',
    number ? `Pedido #${number}` : '',
    '',
    items,
    '',
    `Subtotal: ${cop(priced.subtotal)}`,
    priced.discount ? `Cupón 444: -${cop(priced.discount)}` : '',
    `Envío: ${priced.ship ? cop(priced.ship) : 'Gratis'}`,
    `Total: ${cop(priced.total)}`,
    '',
    customer?.name ? `Nombre: ${customer.name}` : '',
    customer?.phone ? `Celular: ${customer.phone}` : '',
    customer?.city ? `Ciudad: ${customer.city}${customer.department ? `, ${customer.department}` : ''}` : '',
    customer?.address ? `Dirección: ${customer.address}` : '',
    priced && customer ? `Entrega: ${customer.shippingLabel || ''}`.trim() : '',
    '',
    'De estrellas para estrellas.',
  ]
    .filter((line) => line !== '')
    .join('\n');
  return `https://wa.me/573026985311?text=${encodeURIComponent(text)}`;
}
