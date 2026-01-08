import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ShopMenu from './pages/ShopMenu';
import Cart from './pages/Cart';
import OrderStatus from './pages/OrderStatus';
import OrderHistory from './pages/OrderHistory';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ShopMenu />} />
        <Route path="/shop/:shopId" element={<ShopMenu />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/order-status" element={<OrderStatus />} />
        <Route path="/order-history" element={<OrderHistory />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;