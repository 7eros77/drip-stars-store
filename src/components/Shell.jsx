import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../store';
import { FREE_FROM, cop, whatsappHref } from '../quote';

const LINKS = [
  ['#d10', 'Drop'],
  ['#catalogo', 'Catálogo'],
  ['#historia', 'Historia'],
  ['#suite', 'Suite'],
];

export default function Shell({ children }) {
  const store = useStore();
  const location = useLocation();
  const count = store.cart.reduce((sum, line) => sum + line.qty, 0);
  const priced = store.quote;

  useEffect(() => {
    store.closeCart();
    store.closeMenu();
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    document.body.style.overflow = store.cartOpen || store.menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [store.cartOpen, store.menuOpen]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        store.closeCart();
        store.closeMenu();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [store]);

  const home = location.pathname === '/';

  return (
    <>
      <div className="announce">
        <div className="announce-track">
          <span>✦ Collection 10 — Drop 002 activo · Piezas limitadas · Envíos a toda Colombia ✦</span>
          <span aria-hidden="true">✦ Collection 10 — Drop 002 activo · Piezas limitadas · Envíos a toda Colombia ✦</span>
        </div>
      </div>
      <header className="header">
        <Link to="/" className="brand" onClick={store.closeMenu}>
          <img src={`${import.meta.env.BASE_URL}brand/profile.jpg`} alt="" />
          <span>DRIP STARS</span>
        </Link>
        <nav className="nav" aria-label="Principal">
          {LINKS.map(([href, label]) =>
            home ? (
              <a key={href} className="nav-a" href={href}>{label}</a>
            ) : (
              <Link key={href} className="nav-a" to={`/${href}`}>{label}</Link>
            ),
          )}
        </nav>
        <div className="header-side">
          <Link to="/admin" className="ghost">Panel Admin (Demo)</Link>
          <button className="cartbtn" onClick={store.openCart}>
            Carrito <span>{count}</span>
          </button>
          <button className="cartbtn burger" onClick={store.openMenu} aria-label="Abrir menú">
            Menú
          </button>
        </div>
      </header>

      {store.menuOpen && (
        <div className="menu">
          <button className="textbtn" onClick={store.closeMenu}>Cerrar</button>
          {LINKS.map(([href, label]) => (
            <Link key={href} to={`/${href}`} onClick={store.closeMenu}>{label}</Link>
          ))}
          <Link to="/admin" className="ghost" onClick={store.closeMenu}>Panel Admin (Demo)</Link>
        </div>
      )}

      <main>{children}</main>

      <footer className="footer">
        <div className="wrap footer-grid">
          <div>
            <div className="wordmark">DRIP<br />STARS</div>
            <p>De estrellas para estrellas.<br />Nada más equis.</p>
          </div>
          <div>
            <p className="kicker">Suite Stars</p>
            <p>Expo Chía – San Andresito<br />2º piso, Local 202<br />Chía, Cundinamarca</p>
            <a href="https://wa.me/573026985311">WhatsApp 302 698 5311</a>
            <a href="https://instagram.com/the.dripstars" target="_blank" rel="noreferrer">@the.dripstars</a>
          </div>
          <div>
            <p className="kicker">Casa</p>
            <a href={home ? '#faq' : `${import.meta.env.BASE_URL}#faq`}>Envíos y cambios</a>
            <Link to="/admin">Panel Admin (Demo)</Link>
          </div>
        </div>
        <div className="wrap colophon">© 2026 DRIP STARS · Chía</div>
      </footer>

      <div className={store.cartOpen ? 'overlay on' : 'overlay'} onClick={store.closeCart} />
      <aside className={store.cartOpen ? 'drawer on' : 'drawer'} aria-hidden={!store.cartOpen}>
        <div className="drawer-head">
          <h2>Carrito</h2>
          <button className="textbtn" onClick={store.closeCart}>Cerrar</button>
        </div>
        <div className="drawer-body">
          {!priced.lines.length && <p className="hint">Todavía no hay piezas.</p>}
          {priced.lines.map((line) => (
            <article key={`${line.productId}-${line.size}`} className="line">
              <img
                src={line.image?.src}
                alt=""
                style={{ objectFit: line.image?.fit || 'cover', background: line.image?.bg || '#111' }}
              />
              <div>
                <h3>{line.name}</h3>
                <p>Talla {line.size} · {cop(line.price)}</p>
                <div className="qty">
                  <button onClick={() => store.setQty(line.productId, line.size, line.qty - 1)} aria-label="Quitar una">–</button>
                  <span>{line.qty}</span>
                  <button onClick={() => store.setQty(line.productId, line.size, line.qty + 1)} aria-label="Sumar una">+</button>
                </div>
              </div>
              <button className="remove" onClick={() => store.removeLine(line.productId, line.size)}>Quitar</button>
            </article>
          ))}
        </div>
        <div className="drawer-foot">
          <label className="coupon">
            <span className="kicker">Cupón</span>
            <input
              value={store.coupon}
              onChange={(event) => store.setCoupon(event.target.value.trim())}
              placeholder="444"
              inputMode="numeric"
            />
          </label>
          {store.quote.couponOk && <p className="hint">444 aplicado. 10% sobre las piezas.</p>}
          {store.quote.couponBad && <p className="err">Ese código no está activo.</p>}
          <div className="ships">
            <label className={store.shipping === 'nacional' ? 'on' : ''}>
              <input
                type="radio"
                name="ship"
                checked={store.shipping === 'nacional'}
                onChange={() => store.setShipping('nacional')}
              />
              <span>Envío nacional · {priced.ship ? cop(priced.ship) : 'gratis'} · gratis desde {cop(FREE_FROM)}</span>
            </label>
            <label className={store.shipping === 'recogida' ? 'on' : ''}>
              <input
                type="radio"
                name="ship"
                checked={store.shipping === 'recogida'}
                onChange={() => store.setShipping('recogida')}
              />
              <span>Recoger en Suite Stars, Expo Chía, Local 202 · sin costo</span>
            </label>
          </div>
          {priced.lines.length > 0 && store.shipping === 'nacional' && priced.merch < FREE_FROM && (
            <p className="hint">Te faltan {cop(FREE_FROM - priced.merch)} para el envío gratis.</p>
          )}
          <div className="totals">
            <div><span>Subtotal</span><strong>{cop(priced.subtotal)}</strong></div>
            {priced.discount > 0 && <div><span>Descuento</span><strong>-{cop(priced.discount)}</strong></div>}
            <div><span>Envío</span><strong>{priced.ship ? cop(priced.ship) : 'Gratis'}</strong></div>
            <div className="grand"><span>Total</span><strong>{cop(priced.total)}</strong></div>
          </div>
          <Link className="btn block" to="/checkout" onClick={store.closeCart}>Ir a pagar</Link>
          {!!priced.lines.length && (
            <p style={{ marginTop: 14 }}>
              <a className="textlink" href={whatsappHref({ lines: priced.lines, quote: priced })} target="_blank" rel="noreferrer">
                Finalizar por WhatsApp
              </a>
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
