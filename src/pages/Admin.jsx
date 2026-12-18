import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { SIZES, cop, metrics, totalStock, when } from '../quote';

const CATS = [
  ['hoodie', 'Hoodie'],
  ['camiseta', 'Camiseta'],
  ['chaleco', 'Chaleco'],
  ['chaqueta', 'Chaqueta'],
];

export default function Admin() {
  const store = useStore();
  const stats = metrics(store);
  const [piece, setPiece] = useState({ name: '', price: '180000', dropId: store.drops[0]?.id || '', category: 'hoodie', src: store.library[0].src, description: '' });
  const [dropForm, setDropForm] = useState({ name: '', code: '', description: '' });
  const [made, setMade] = useState('');

  function publishPiece(event) {
    event.preventDefault();
    if (piece.name.trim().length < 2 || !(Number(piece.price) > 0)) {
      setMade('Falta el nombre o el precio.');
      return;
    }
    store.addProduct(piece);
    setMade(`“${piece.name.trim()}” ya está en la tienda.`);
    setPiece((current) => ({ ...current, name: '', description: '' }));
  }

  function publishDrop(event) {
    event.preventDefault();
    if (dropForm.name.trim().length < 2 || dropForm.code.trim().length < 2) {
      setMade('El drop necesita nombre y código.');
      return;
    }
    store.addDrop(dropForm);
    setMade(`Drop “${dropForm.name.trim()}” creado.`);
    setDropForm({ name: '', code: '', description: '' });
  }

  return (
    <div className="admin">
      <div className="demo-bar">Modo demo — Panel del cliente. Los cambios se ven en la tienda de este navegador. No hay cobro real.</div>
      <p className="kicker" style={{ marginTop: 28 }}>Backstage</p>
      <h1 className="display">Panel</h1>
      <p><Link className="textlink" to="/">Ver la tienda</Link></p>

      <section className="metrics">
        <div><strong>{cop(stats.revenue)}</strong><span>Ventas</span></div>
        <div><strong>{stats.dayCount}</strong><span>Pedidos hoy</span></div>
        <div><strong>{stats.monthCount}</strong><span>Pedidos del mes</span></div>
        <div><strong>{stats.active}</strong><span>Drops activos</span></div>
      </section>
      {!!stats.low.length && (
        <div className="low">
          {stats.low.slice(0, 6).map((item) => (
            <span key={`${item.id}-${item.size}`}>{item.name} · talla {item.size} · queda 1</span>
          ))}
        </div>
      )}

      <section>
        <h2>Drops</h2>
        {store.drops.map((drop) => (
          <article key={drop.id} className="drow">
            <div>
              <p className="kicker">{drop.code} · {drop.status}</p>
              <h3 style={{ margin: '6px 0' }}>{drop.name}</h3>
              <label className="field">
                <span>Descripción</span>
                <textarea value={drop.description} onChange={(event) => store.updateDrop(drop.id, { description: event.target.value })} />
              </label>
            </div>
            <button className="textbtn" onClick={() => store.updateDrop(drop.id, { status: drop.status === 'activo' ? 'pausado' : 'activo' })}>
              {drop.status === 'activo' ? 'Pausar' : 'Activar'}
            </button>
          </article>
        ))}
        <details className="fold">
          <summary>Nuevo drop</summary>
          <form onSubmit={publishDrop}>
            <label className="field"><span>Nombre</span><input value={dropForm.name} onChange={(event) => setDropForm({ ...dropForm, name: event.target.value })} /></label>
            <label className="field"><span>Código</span><input value={dropForm.code} onChange={(event) => setDropForm({ ...dropForm, code: event.target.value })} placeholder="DROP 003" /></label>
            <label className="field"><span>Descripción</span><textarea value={dropForm.description} onChange={(event) => setDropForm({ ...dropForm, description: event.target.value })} /></label>
            <button className="btn" type="submit">Crear drop</button>
          </form>
        </details>
      </section>

      <section>
        <h2>Prendas</h2>
        {store.products.map((product) => {
          const drop = store.drops.find((item) => item.id === product.dropId);
          return (
            <article key={product.id} className="prow">
              <img src={product.images[0]?.src} alt="" style={{ objectFit: product.images[0]?.fit || 'cover', background: product.images[0]?.bg }} />
              <div>
                <p className="kicker">{product.sku} · {drop?.name || 'Sin drop'} · {totalStock(product)} en stock</p>
                <h3 style={{ margin: '4px 0 10px' }}>{product.name}</h3>
                <div className="stocks">
                  <label className="inline">Precio COP
                    <input
                      inputMode="numeric"
                      value={product.price}
                      onChange={(event) => store.updateProduct(product.id, { price: Math.max(0, Math.round(Number(event.target.value) || 0)) })}
                    />
                  </label>
                  {SIZES.map((size) => (
                    <label key={size}>{size}
                      <input
                        inputMode="numeric"
                        value={product.stock?.[size] || 0}
                        onChange={(event) => store.updateProduct(product.id, {
                          stock: { ...product.stock, [size]: Math.max(0, Math.floor(Number(event.target.value) || 0)) },
                        })}
                      />
                    </label>
                  ))}
                  <label className="inline">Drop
                    <select value={product.dropId} onChange={(event) => store.updateProduct(product.id, { dropId: event.target.value })}>
                      {store.drops.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                  </label>
                </div>
                <label className="checkline">
                  <input type="checkbox" checked={!!product.soldOut} onChange={(event) => store.updateProduct(product.id, { soldOut: event.target.checked })} />
                  Marcar agotado
                </label>
              </div>
            </article>
          );
        })}
        <details className="fold">
          <summary>Nueva prenda</summary>
          <form onSubmit={publishPiece}>
            <label className="field"><span>Nombre</span><input value={piece.name} onChange={(event) => setPiece({ ...piece, name: event.target.value })} /></label>
            <label className="field"><span>Precio COP</span><input inputMode="numeric" value={piece.price} onChange={(event) => setPiece({ ...piece, price: event.target.value })} /></label>
            <label className="field">
              <span>Categoría</span>
              <select value={piece.category} onChange={(event) => setPiece({ ...piece, category: event.target.value })}>
                {CATS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Drop</span>
              <select value={piece.dropId} onChange={(event) => setPiece({ ...piece, dropId: event.target.value })}>
                {store.drops.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <p className="kicker">Foto de la casa</p>
            <div className="picker">
              {store.library.map((item) => (
                <button type="button" key={item.src} className={piece.src === item.src ? 'on' : ''} onClick={() => setPiece({ ...piece, src: item.src })}>
                  <img src={item.src} alt={item.label} />
                </button>
              ))}
            </div>
            <label className="field"><span>Descripción</span><textarea value={piece.description} onChange={(event) => setPiece({ ...piece, description: event.target.value })} /></label>
            <button className="btn" type="submit">Publicar prenda</button>
          </form>
        </details>
      </section>

      <section>
        <h2>Pedidos</h2>
        {store.orders.map((order) => (
          <article key={order.id} className="orow">
            <div>
              <p className="kicker">#{order.number} · {when(order.createdAt)}</p>
              <h3 style={{ margin: '4px 0' }}>{order.customer.name}</h3>
              <p className="hint">{order.customer.city} · {order.payment}</p>
              <p className="hint">{order.lines.map((line) => `${line.name} ${line.size} x${line.qty}`).join(' · ')}</p>
            </div>
            <strong className="price">{cop(order.total)}</strong>
            <select value={order.status} onChange={(event) => store.setStatus(order.id, event.target.value)} aria-label={`Estado de ${order.number}`}>
              {['Pendiente', 'Pagado', 'Enviado', 'Entregado'].map((status) => <option key={status}>{status}</option>)}
            </select>
          </article>
        ))}
      </section>

      {made && <p className="hint">{made}</p>}
      <p className="admin-actions">
        <button className="textbtn" onClick={store.reset}>Restablecer demo</button>
      </p>
    </div>
  );
}
