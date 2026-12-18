import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../store';
import { SIZES, cop, totalStock } from '../quote';

export default function Product() {
  const { id } = useParams();
  const store = useStore();
  const product = store.products.find((item) => item.id === id);
  const drop = store.drops.find((item) => item.id === product?.dropId);
  const [photo, setPhoto] = useState(0);
  const [size, setSize] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    setPhoto(0);
    setSize('');
    setNote('');
  }, [id]);

  useEffect(() => {
    if (product) document.title = `${product.name} — DRIP STARS`;
    return () => {
      document.title = 'DRIP STARS — De estrellas para estrellas';
    };
  }, [product]);

  if (!product) {
    return (
      <div className="wrap block">
        <p className="kicker">Pieza</p>
        <h2 className="display">Esa pieza ya no está.</h2>
        <Link className="textlink" to="/#catalogo">Volver al catálogo</Link>
      </div>
    );
  }

  const image = product.images[photo] || product.images[0];
  const paused = drop?.status !== 'activo';
  const gone = product.soldOut || totalStock(product) === 0;
  const left = size ? product.stock?.[size] || 0 : totalStock(product);

  function add() {
    if (!size) {
      setNote('Elige una talla.');
      return;
    }
    store.addToCart(product.id, size);
  }

  return (
    <article className="pdp">
      <div>
        <div className="frame" style={{ background: image?.bg || '#0c0c0e' }}>
          <img src={image?.src} alt={image?.alt || product.name} style={{ objectFit: image?.fit || 'cover', objectPosition: image?.pos || 'center' }} />
        </div>
        {product.images.length > 1 && (
          <div className="thumbs">
            {product.images.map((item, index) => (
              <button key={item.src} className={index === photo ? 'on' : ''} onClick={() => setPhoto(index)}>
                <img src={item.src} alt="" style={{ objectFit: item.fit || 'cover', background: item.bg }} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="pdp-info">
        <p className="kicker">{drop?.name} · {product.sku}</p>
        <h1>{product.name}</h1>
        <p className="price">{cop(product.price)}</p>
        <p className="lede" style={{ marginTop: 22 }}>{product.description}</p>
        <p className="hint">{product.spec}</p>
        <div className="sizes" role="group" aria-label="Tallas">
          {SIZES.map((label) => {
            const n = product.stock?.[label] || 0;
            return (
              <button
                key={label}
                className={size === label ? 'size on' : 'size'}
                disabled={!n || paused || product.soldOut}
                onClick={() => { setSize(label); setNote(''); }}
              >
                {label}
              </button>
            );
          })}
        </div>
        <p className={left && left <= 2 ? 'stockline warn' : 'stockline'}>
          {paused ? 'Este drop está en pausa.' : gone ? 'Agotado.' : size ? (left ? `Quedan ${left} en talla ${size}.` : 'Esa talla se agotó.') : `${totalStock(product)} piezas en total.`}
        </p>
        {note && <p className="err">{note}</p>}
        <div style={{ marginTop: 22 }}>
          <button className="btn block" disabled={paused || gone} onClick={add}>
            {paused ? 'Drop en pausa' : gone ? 'Agotado' : 'Agregar al carrito'}
          </button>
        </div>
        <details className="fold">
          <summary>Guía de tallas oversize</summary>
          <table className="guide">
            <thead>
              <tr><th>Talla</th><th>Pecho</th><th>Largo</th><th>Hombro</th></tr>
            </thead>
            <tbody>
              <tr><td>S</td><td>58</td><td>70</td><td>54</td></tr>
              <tr><td>M</td><td>62</td><td>73</td><td>57</td></tr>
              <tr><td>L</td><td>66</td><td>76</td><td>60</td></tr>
              <tr><td>XL</td><td>70</td><td>79</td><td>63</td></tr>
            </tbody>
          </table>
          <p className="hint">Centímetros. Si quieres la caída de las fotos, pide tu talla de siempre: ya viene holgada.</p>
        </details>
        <p className="hint">Envío nacional $15.000 · gratis desde $250.000 · recogida en Suite Stars sin costo.</p>
      </div>
    </article>
  );
}
