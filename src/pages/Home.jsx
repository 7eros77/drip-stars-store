import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { cop, totalStock } from '../quote';

const END = new Date('2026-12-28T23:59:59-05:00').getTime();
const FILTERS = [
  ['todo', 'Todo'],
  ['d10', 'Drop 002'],
  ['d444', 'Colección 444'],
  ['sirius', 'Sirius'],
  ['hoodie', 'Hoodies'],
  ['camiseta', 'Camisetas'],
  ['chaleco', 'Chalecos'],
  ['chaqueta', 'Chaquetas'],
];

function useCountdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, END - now);
  const total = Math.floor(left / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    mins: Math.floor((total % 3600) / 60),
    secs: total % 60,
  };
}

function Shot({ image, alt }) {
  if (!image) return null;
  return (
    <div className="frame" style={{ background: image.bg || '#0c0c0e' }}>
      <img src={image.src} alt={alt || image.alt || ''} style={{ objectFit: image.fit || 'cover', objectPosition: image.pos || 'center' }} />
    </div>
  );
}

function Card({ product, drop }) {
  const left = totalStock(product);
  const paused = drop?.status !== 'activo';
  return (
    <Link to={`/producto/${product.id}`} className={left ? 'card' : 'card out'}>
      <Shot image={product.images[0]} alt={product.name} />
      <div className="card-meta">
        <p className="kicker">{drop?.code || 'DRIP STARS'}</p>
        <h3>{product.name}</h3>
        <p className="price">{cop(product.price)}</p>
        <p className={left && left <= 3 ? 'stockline warn' : 'stockline'}>
          {paused ? 'Drop en pausa' : left ? `${left} ${left === 1 ? 'pieza' : 'piezas'}` : 'Agotado'}
        </p>
      </div>
    </Link>
  );
}

function Grid({ products, drops }) {
  if (!products.length) return <p className="hint">No hay piezas en esta selección.</p>;
  return (
    <div className="grid">
      {products.map((product) => (
        <Card key={product.id} product={product} drop={drops.find((drop) => drop.id === product.dropId)} />
      ))}
    </div>
  );
}

export default function Home() {
  const { products, drops } = useStore();
  const [filter, setFilter] = useState('todo');
  const time = useCountdown();
  const pieces = products.filter((product) => product.dropId === 'd10').reduce((sum, product) => sum + totalStock(product), 0);
  const pad = (n) => String(n).padStart(2, '0');

  const match = (product) => {
    if (filter === 'todo') return true;
    if (['d10', 'd444', 'sirius'].includes(filter) || filter.startsWith('d')) return product.dropId === filter;
    return product.category === filter;
  };

  return (
    <>
      <section className="hero">
        <div className="hero-media">
          <img src={`${import.meta.env.BASE_URL}brand/post-05.jpg`} alt="Hoodie carmesí DRIP STARS en Suite Stars, Chía" style={{ objectPosition: 'center 18%' }} />
        </div>
        <div className="hero-copy">
          <p className="kicker">Chía, Colombia</p>
          <div>
            <span className="markline" />
            <h1 className="wordmark">DRIP<br />STARS</h1>
            <p className="tag">
              De estrellas para estrellas.
              <br />
              <em>Nada más equis.</em>
            </p>
            <div className="hero-actions">
              <a className="btn" href="#d10">Entrar al drop</a>
              <a className="textlink" href="#catalogo">Ver catálogo</a>
            </div>
          </div>
          <div className="hero-foot">
            <div className="count" aria-label="Cierre del drop">
              {[['Días', time.days], ['Horas', time.hours], ['Min', time.mins], ['Seg', time.secs]].map(([label, value]) => (
                <div key={label}>
                  <b>{pad(value)}</b>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <p className="pieces">{pieces} piezas en el Drop 002 · cierra el 28 de diciembre</p>
          </div>
        </div>
      </section>

      <figure className="plate">
        <img src={`${import.meta.env.BASE_URL}brand/post-00.jpg`} alt="Afiche de campaña DRIP STARS" />
        <figcaption>Campaña · De estrellas para estrellas</figcaption>
      </figure>

      <section className="block" id="catalogo">
        <div className="wrap">
          <p className="kicker">01 — Catálogo</p>
          <h2 className="display">Piezas de la casa</h2>
          <div className="filters" role="tablist">
            {FILTERS.map(([id, label]) => (
              <button key={id} className={filter === id ? 'on' : ''} onClick={() => setFilter(id)}>{label}</button>
            ))}
          </div>
          {filter !== 'todo' && <Grid products={products.filter(match)} drops={drops} />}
        </div>

        {filter === 'todo' &&
          drops.map((drop) => {
            const items = products.filter((product) => product.dropId === drop.id);
            return (
              <div key={drop.id} id={drop.id} className="block" style={{ paddingTop: 28 }}>
                <div className="wrap">
                  <p className="kicker" style={drop.id === 'sirius' ? { color: 'var(--lilac)' } : undefined}>
                    {drop.code} · {drop.status === 'activo' ? 'Activo' : 'En pausa'}
                  </p>
                  {drop.id === 'd444' ? <h2 className="num444">444</h2> : <h2 className="display">{drop.name}</h2>}
                  <p className="lede">{drop.description}</p>
                </div>
                {drop.id === 'd10' && (
                  <figure className="plate" style={{ marginTop: 36 }}>
                    <img src={`${import.meta.env.BASE_URL}brand/post-01.jpg`} alt="Lámina de Collection 10, Drop 002" />
                    <figcaption>Collection 10 — Drop 002 · Nada más equis</figcaption>
                  </figure>
                )}
                {drop.id === 'd444' && (
                  <figure className="plate" style={{ marginTop: 28 }}>
                    <img src={`${import.meta.env.BASE_URL}brand/post-02.jpg`} alt="Afiche Colección 444, caballo y estrellas" />
                    <figcaption>Colección 444 · Drip Stars Studios</figcaption>
                  </figure>
                )}
                <div className="wrap">
                  <Grid products={items} drops={drops} />
                </div>
              </div>
            );
          })}
      </section>

      <section className="block" id="historia">
        <div className="wrap split">
          <div>
            <p className="kicker">02 — La casa</p>
            <h2 className="display">Nace en el segundo piso.</h2>
            <p className="lede">
              DRIP STARS no sale de un tablero de tendencias. Sale de Expo San Andresito, en Chía:
              local 202, donde la prenda se prueba, se suelta el drop y se entrega en mano.
            </p>
            <p className="lede" style={{ marginTop: 16 }}>
              La estrella de cuatro puntas es la firma. El 444, el sello. Cada colección es corta.
              Cuando se acaba, se acaba.
            </p>
            <p className="tag" style={{ marginTop: 28 }}>
              De estrellas para estrellas.
              <br />
              <em>Nada más equis.</em>
            </p>
          </div>
          <figure className="scene" style={{ margin: 0 }}>
            <img src={`${import.meta.env.BASE_URL}brand/post-09.jpg`} alt="Noche de campaña DRIP STARS" style={{ height: '100%', minHeight: 420, objectPosition: 'center center' }} />
          </figure>
        </div>
      </section>

      <section className="block" id="escena">
        <div className="wrap">
          <p className="kicker">03 — Escena</p>
          <h2 className="display">Quien ya carga la estrella.</h2>
        </div>
        <figure className="scene">
          <img src={`${import.meta.env.BASE_URL}brand/post-04.jpg`} alt="Campaña con la escena de Chía" />
          <figcaption>01 — @star.samurai_</figcaption>
        </figure>
        <figure className="scene" style={{ marginTop: 28 }}>
          <img src={`${import.meta.env.BASE_URL}brand/post-08.jpg`} alt="Perchas de DRIP STARS en Suite Stars" style={{ objectPosition: 'center center' }} />
          <figcaption>02 — Suite Stars · noche de drop</figcaption>
        </figure>
        <figure className="scene" style={{ marginTop: 28 }}>
          <img src={`${import.meta.env.BASE_URL}brand/post-03.jpg`} alt="El local de noche, con el neón de la casa" style={{ objectPosition: 'center center' }} />
          <figcaption>03 — El local · Chía</figcaption>
        </figure>
      </section>

      <section className="block" id="suite">
        <div className="wrap split">
          <figure className="scene" style={{ margin: 0 }}>
            <img src={`${import.meta.env.BASE_URL}brand/post-10.jpg`} alt="Interior de Suite Stars, Expo Chía" style={{ height: '100%', minHeight: 460 }} />
          </figure>
          <div className="suite-address">
            <p className="kicker">04 — Tienda</p>
            <h2 className="display">Suite Stars</h2>
            <p className="addr">
              Expo Chía – San Andresito
              <br />
              2º piso, Local 202
              <br />
              Chía, Cundinamarca
            </p>
            <p style={{ marginTop: 28 }}>
              <a className="biglink" href="https://wa.me/573026985311">302 698 5311</a>
            </p>
            <p>
              <a className="biglink" href="https://instagram.com/the.dripstars" target="_blank" rel="noreferrer">@the.dripstars</a>
            </p>
            <p className="hint">Recogida sin costo. Envíos a toda Colombia.</p>
          </div>
        </div>
      </section>

      <section className="block" id="faq">
        <div className="wrap">
          <p className="kicker">05 — Preguntas</p>
          <h2 className="display">Envíos, tallas, cambios.</h2>
          <div style={{ marginTop: 28 }}>
            <details className="faq-item">
              <summary>¿Cómo llegan los envíos?</summary>
              <p>
                A toda Colombia. El envío nacional cuesta $15.000 y es gratis desde $250.000.
                En ciudades principales, entre 2 y 5 días hábiles; al resto del país, entre 3 y 8.
                También puedes recoger sin costo en Suite Stars, Expo Chía, 2º piso, local 202.
              </p>
            </details>
            <details className="faq-item">
              <summary>¿Cómo pido la talla oversize?</summary>
              <p>
                El corte ya es holgado. Si quieres la caída de las fotos, pide tu talla de siempre.
                Sube una solo si la quieres aún más amplia. En cada pieza está la guía en centímetros:
                pecho, largo y hombro.
              </p>
            </details>
            <details className="faq-item">
              <summary>¿Hay cambios?</summary>
              <p>
                Sí, dentro de 7 días, con la prenda sin uso y con etiqueta. El cambio de talla depende
                del stock. En drops agotados solo cambiamos por defecto de confección. Escríbenos por
                WhatsApp al 302 698 5311.
              </p>
            </details>
            <details className="faq-item">
              <summary>¿Con qué se paga?</summary>
              <p>
                Nequi, PSE y tarjeta por Wompi o Mercado Pago. En esta presentación el pago es una
                simulación: el pedido queda registrado en el panel y no se hace ningún cobro.
              </p>
            </details>
          </div>
        </div>
      </section>
    </>
  );
}
