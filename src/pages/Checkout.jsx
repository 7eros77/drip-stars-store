import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { BANKS, DEPARTMENTS } from '../data';
import { useStore } from '../store';
import { cop, whatsappHref } from '../quote';

const EMPTY = { name: '', phone: '', city: '', department: '', address: '', nequi: '', bank: '', card: '', exp: '', cvv: '' };

function digits(value) {
  return String(value || '').replace(/\D/g, '');
}

export default function Checkout() {
  const store = useStore();
  const navigate = useNavigate();
  const priced = store.quote;
  const [form, setForm] = useState(EMPTY);
  const [method, setMethod] = useState('nequi');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function validate() {
    const next = {};
    if (form.name.trim().length < 3) next.name = 'Escribe tu nombre completo.';
    const phone = digits(form.phone);
    if (phone.length < 10) next.phone = 'El celular debe tener 10 dígitos.';
    if (store.shipping === 'nacional') {
      if (form.city.trim().length < 2) next.city = 'Indica la ciudad.';
      if (!form.department) next.department = 'Elige el departamento.';
      if (form.address.trim().length < 5) next.address = 'Escribe la dirección.';
    }
    if (method === 'nequi' && digits(form.nequi || form.phone).length < 10) next.nequi = 'Número Nequi de 10 dígitos.';
    if (method === 'pse' && !form.bank) next.bank = 'Elige el banco.';
    if (method === 'tarjeta') {
      const pan = digits(form.card);
      if (pan.length < 13) next.card = 'Revisa el número de la tarjeta.';
      if (!/^\d{2}\/\d{2}$/.test(form.exp.trim())) next.exp = 'Usa el formato MM/AA.';
      if (digits(form.cvv).length < 3) next.cvv = 'CVV de 3 o 4 dígitos.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function paymentLabel() {
    if (method === 'nequi') return 'Nequi';
    if (method === 'pse') return `PSE · ${form.bank}`;
    return `Tarjeta ···${digits(form.card).slice(-4)}`;
  }

  function finish(kind) {
    if (busy) return;
    if (kind !== 'whatsapp' && !validate()) return;
    if (kind === 'whatsapp' && !priced.lines.length) return;
    if (kind === 'whatsapp') {
      const soft = {};
      if (form.name.trim().length < 3) soft.name = 'Escribe tu nombre para el pedido.';
      if (digits(form.phone).length < 10) soft.phone = 'Deja un celular de contacto.';
      setErrors(soft);
      if (Object.keys(soft).length) return;
    }
    setBusy(true);
    const customer = {
      name: form.name.trim(),
      phone: digits(form.phone),
      city: form.city.trim() || 'Chía',
      department: form.department || 'Cundinamarca',
      address: store.shipping === 'recogida' ? 'Recogida en Suite Stars, Local 202' : form.address.trim(),
    };
    const order = store.placeOrder({
      customer,
      payment: kind === 'whatsapp' ? 'WhatsApp' : paymentLabel(),
      method: kind === 'whatsapp' ? 'whatsapp' : method,
    });
    if (!order) {
      setBusy(false);
      return;
    }
    if (kind === 'whatsapp') {
      const href = whatsappHref({
        lines: order.lines,
        quote: { subtotal: order.subtotal, discount: order.discount, ship: order.shipping, total: order.total },
        customer,
        number: order.number,
      });
      window.open(href, '_blank', 'noopener');
    }
    navigate(`/pedido/${order.number}`);
  }

  if (!priced.lines.length) {
    return (
      <div className="wrap block">
        <p className="kicker">Checkout</p>
        <h2 className="display">Tu carrito está vacío.</h2>
        <Link className="textlink" to="/#catalogo">Ver piezas</Link>
      </div>
    );
  }

  return (
    <div className="check">
      <form onSubmit={(event) => { event.preventDefault(); finish('pago'); }}>
        <p className="kicker">Checkout</p>
        <h1 className="display">Datos de envío</h1>
        <label className="field">
          <span>Nombre</span>
          <input value={form.name} onChange={(event) => set('name', event.target.value)} autoComplete="name" />
          {errors.name && <em className="err">{errors.name}</em>}
        </label>
        <label className="field">
          <span>Celular</span>
          <input value={form.phone} onChange={(event) => set('phone', event.target.value)} inputMode="tel" autoComplete="tel" placeholder="300 000 0000" />
          {errors.phone && <em className="err">{errors.phone}</em>}
        </label>
        {store.shipping === 'nacional' && (
          <>
            <label className="field">
              <span>Ciudad</span>
              <input value={form.city} onChange={(event) => set('city', event.target.value)} autoComplete="address-level2" />
              {errors.city && <em className="err">{errors.city}</em>}
            </label>
            <label className="field">
              <span>Departamento</span>
              <select value={form.department} onChange={(event) => set('department', event.target.value)} autoComplete="address-level1">
                <option value="">Seleccionar</option>
                {DEPARTMENTS.map((item) => <option key={item}>{item}</option>)}
              </select>
              {errors.department && <em className="err">{errors.department}</em>}
            </label>
            <label className="field">
              <span>Dirección</span>
              <input value={form.address} onChange={(event) => set('address', event.target.value)} autoComplete="street-address" />
              {errors.address && <em className="err">{errors.address}</em>}
            </label>
          </>
        )}
        {store.shipping === 'recogida' && (
          <p className="lede">Recoges en Suite Stars, Expo Chía – San Andresito, 2º piso, Local 202.</p>
        )}

        <p className="pay-label" style={{ marginTop: 12 }}>Pago · simulación</p>
        <div className="pay">
          {[
            ['nequi', 'Nequi'],
            ['pse', 'PSE'],
            ['tarjeta', 'Tarjeta crédito / débito · Wompi / Mercado Pago'],
          ].map(([id, label]) => (
            <button type="button" key={id} className={method === id ? 'on' : ''} onClick={() => setMethod(id)}>{label}</button>
          ))}
        </div>
        {method === 'nequi' && (
          <label className="field">
            <span>Número Nequi</span>
            <input value={form.nequi} onChange={(event) => set('nequi', event.target.value)} inputMode="tel" placeholder={form.phone || '300 000 0000'} />
            {errors.nequi && <em className="err">{errors.nequi}</em>}
          </label>
        )}
        {method === 'pse' && (
          <label className="field">
            <span>Banco</span>
            <select value={form.bank} onChange={(event) => set('bank', event.target.value)}>
              <option value="">Seleccionar</option>
              {BANKS.map((bank) => <option key={bank}>{bank}</option>)}
            </select>
            {errors.bank && <em className="err">{errors.bank}</em>}
          </label>
        )}
        {method === 'tarjeta' && (
          <>
            <label className="field">
              <span>Número</span>
              <input value={form.card} onChange={(event) => set('card', event.target.value)} inputMode="numeric" autoComplete="off" />
              {errors.card && <em className="err">{errors.card}</em>}
            </label>
            <div className="split">
              <label className="field">
                <span>Vence</span>
                <input value={form.exp} onChange={(event) => set('exp', event.target.value)} placeholder="MM/AA" autoComplete="off" />
                {errors.exp && <em className="err">{errors.exp}</em>}
              </label>
              <label className="field">
                <span>CVV</span>
                <input value={form.cvv} onChange={(event) => set('cvv', event.target.value)} inputMode="numeric" autoComplete="off" />
                {errors.cvv && <em className="err">{errors.cvv}</em>}
              </label>
            </div>
          </>
        )}
        <p className="hint">Simulación de pago. No se hace ningún cobro. El pedido sí queda en el panel.</p>
        <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', alignItems: 'center', marginTop: 18 }}>
          <button className="btn" type="submit" disabled={busy}>Confirmar pedido</button>
          <button className="textbtn" type="button" onClick={() => finish('whatsapp')}>Finalizar por WhatsApp</button>
        </div>
      </form>
      <aside className="summary">
        <p className="kicker">Resumen</p>
        <h2>Tu pedido</h2>
        {priced.lines.map((line) => (
          <div className="line" key={`${line.productId}-${line.size}`}>
            <div>
              <h3>{line.name}</h3>
              <p>Talla {line.size} · x{line.qty}</p>
            </div>
            <strong className="price">{cop(line.price * line.qty)}</strong>
          </div>
        ))}
        <div className="totals">
          <div><span>Subtotal</span><strong>{cop(priced.subtotal)}</strong></div>
          {priced.discount > 0 && <div><span>Cupón 444</span><strong>-{cop(priced.discount)}</strong></div>}
          <div><span>Envío</span><strong>{priced.ship ? cop(priced.ship) : 'Gratis'}</strong></div>
          <div className="grand"><span>Total</span><strong>{cop(priced.total)}</strong></div>
        </div>
      </aside>
    </div>
  );
}

export function Receipt() {
  const { number } = useParams();
  const { orders } = useStore();
  const order = orders.find((item) => item.number === number || item.id === number);
  if (!order) {
    return (
      <div className="wrap block">
        <p className="kicker">Pedido</p>
        <h2 className="display">No encontramos ese número.</h2>
        <Link className="textlink" to="/">Volver a la tienda</Link>
      </div>
    );
  }
  return (
    <div className="wrap block">
      <p className="kicker">Pedido registrado</p>
      <p className="order-no">#{order.number}</p>
      <p className="lede">
        Gracias, {order.customer.name.split(' ')[0]}. Quedó {order.status.toLowerCase()} por {order.payment}.
        {order.shippingMethod === 'recogida' ? ' Lo recoges en Suite Stars.' : ` Lo enviamos a ${order.customer.city}.`}
      </p>
      <div style={{ maxWidth: 520, marginTop: 28 }}>
        {order.lines.map((line, index) => (
          <div className="line" key={`${line.name}-${index}`}>
            <div>
              <h3>{line.name}</h3>
              <p>Talla {line.size} · x{line.qty}</p>
            </div>
            <strong className="price">{cop(line.price * line.qty)}</strong>
          </div>
        ))}
        <div className="totals">
          <div><span>Subtotal</span><strong>{cop(order.subtotal)}</strong></div>
          {order.discount > 0 && <div><span>Descuento</span><strong>-{cop(order.discount)}</strong></div>}
          <div><span>Envío</span><strong>{order.shipping ? cop(order.shipping) : 'Gratis'}</strong></div>
          <div className="grand"><span>Total</span><strong>{cop(order.total)}</strong></div>
        </div>
      </div>
      <div className="receipt-actions">
        <Link className="btn" to="/admin">Ver en el panel</Link>
        <Link className="textlink" to="/">Seguir en la tienda</Link>
      </div>
    </div>
  );
}
