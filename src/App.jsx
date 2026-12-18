import { Route, Routes } from 'react-router-dom';
import Shell from './components/Shell';
import Home from './pages/Home';
import Product from './pages/Product';
import Checkout, { Receipt } from './pages/Checkout';
import Admin from './pages/Admin';

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/producto/:id" element={<Product />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/pedido/:number" element={<Receipt />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Shell>
  );
}
