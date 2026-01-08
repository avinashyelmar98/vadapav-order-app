import { useState, useEffect } from 'react';
import { CheckCircle, Clock, Package, Home } from 'lucide-react';

export default function OrderStatus() {
  const [order, setOrder] = useState(null);

  const menuItems = [
    { id: 1, name: 'Vadapav', price: 15, image: '🥙' },
    { id: 2, name: 'Bhaji', price: 20, image: '🍛' },
    { id: 3, name: 'Samosa', price: 12, image: '🥟' },
    { id: 4, name: 'Chai', price: 10, image: '☕' }
  ];

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    const lastOrder = localStorage.getItem('lastOrder');
    const orderTime = new Date().toLocaleString();
    const orderId = 'ORD-' + Date.now();

    if (savedCart && !lastOrder) {
      // Only create new order if there's a cart and NO existing order
      const cart = JSON.parse(savedCart);
      const items = Object.entries(cart).map(([itemId, qty]) => {
        const item = menuItems.find(i => i.id === parseInt(itemId));
        return item ? { ...item, quantity: qty } : null;
      }).filter(Boolean);

      const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

      const newOrder = {
        orderId: orderId,
        items: items,
        total: total,
        status: 'PREPARING',
        orderTime: orderTime
      };

      setOrder(newOrder);
      localStorage.setItem('lastOrder', JSON.stringify(newOrder));

      // Save to order history ONLY ONCE
      const orderHistory = localStorage.getItem('orderHistory');
      let historyArray = orderHistory ? JSON.parse(orderHistory) : [];

      // Check if order already exists (prevent duplicates)
      const orderExists = historyArray.some(o => o.orderId === orderId);
      if (!orderExists) {
        historyArray.push(newOrder);
        localStorage.setItem('orderHistory', JSON.stringify(historyArray));
      }

      // Clear cart after saving
      localStorage.removeItem('cart');
    } else if (lastOrder) {
      // Load existing order
      setOrder(JSON.parse(lastOrder));
    }

    // Auto status update (demo)
    const statusFlow = ['PREPARING', 'READY', 'DELIVERED'];
    let currentIndex = 0;

    const interval = setInterval(() => {
      currentIndex++;
      if (currentIndex < statusFlow.length) {
        setOrder(prev => {
          if (prev) {
            const updated = { ...prev, status: statusFlow[currentIndex] };
            localStorage.setItem('lastOrder', JSON.stringify(updated));

            // Update status in history too
            const orderHistory = localStorage.getItem('orderHistory');
            if (orderHistory) {
              let historyArray = JSON.parse(orderHistory);
              const orderIndex = historyArray.findIndex(o => o.orderId === prev.orderId);
              if (orderIndex !== -1) {
                historyArray[orderIndex].status = statusFlow[currentIndex];
                localStorage.setItem('orderHistory', JSON.stringify(historyArray));
              }
            }

            return updated;
          }
          return prev;
        });
      } else {
        clearInterval(interval);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status) => {
    if (status === 'PREPARING') return <Clock className="w-12 h-12 text-orange-500" />;
    if (status === 'READY') return <Package className="w-12 h-12 text-green-500" />;
    return <CheckCircle className="w-12 h-12 text-green-600" />;
  };

  const getStatusText = (status) => {
    if (status === 'PREPARING') return 'Preparing Your Order';
    if (status === 'READY') return 'Order Ready for Pickup!';
    return 'Order Delivered!';
  };

  const handleBackToMenu = () => {
    localStorage.removeItem('cart');
    window.location.href = '/';
  };

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No Order Found</h2>
          <p className="text-gray-600 mb-6">Place an order to see status</p>
          <button
            onClick={handleBackToMenu}
            className="px-8 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600"
          >
            Go to Menu
          </button>
        </div>
      </div>
    );
  }

  const isCompleted = (status) => {
    const order_status = ['PREPARING', 'READY', 'DELIVERED'];
    const currentIdx = order_status.indexOf(order.status);
    const checkIdx = order_status.indexOf(status);
    return checkIdx <= currentIdx;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 pb-32">
      <header className="bg-white shadow-md">
        <div className="container mx-auto max-w-4xl px-4 py-4">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Order Status</h1>
        </div>
      </header>

      <main className="container mx-auto max-w-4xl px-4 py-6">
        {/* Success Badge */}
        <div className="bg-green-50 border-2 border-green-300 rounded-xl p-6 mb-6 text-center">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-3" />
          <h2 className="text-2xl font-bold text-green-700 mb-2">Order Confirmed!</h2>
          <p className="text-green-600">Thank you for your order</p>
        </div>

        {/* Order Info */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-500">Order ID</p>
              <p className="text-lg font-bold text-gray-800">{order.orderId}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-sm text-gray-500">Order Time</p>
              <p className="text-sm font-medium text-gray-700">{order.orderTime}</p>
            </div>
          </div>

          {/* Current Status */}
          <div className="flex items-center justify-center gap-3 p-4 bg-orange-50 border-2 border-orange-300 rounded-lg">
            {getStatusIcon(order.status)}
            <div>
              <p className="font-bold text-lg text-orange-700">{getStatusText(order.status)}</p>
              <p className="text-sm text-orange-600">
                {order.status === 'PREPARING' && 'Your food is being prepared...'}
                {order.status === 'READY' && 'Please collect your order!'}
                {order.status === 'DELIVERED' && 'Enjoy your meal!'}
              </p>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h3 className="font-bold text-lg mb-6 text-gray-800">Order Timeline</h3>

          <div className="space-y-6">
            {/* Step 1 */}
            <div className="flex gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isCompleted('PREPARING') ? 'bg-orange-500' : 'bg-gray-300'}`}>
                {isCompleted('PREPARING') ? (
                  <CheckCircle className="w-6 h-6 text-white" />
                ) : (
                  <Clock className="w-6 h-6 text-gray-500" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-800">Order Placed</p>
                <p className="text-sm text-gray-500">Your order is being prepared</p>
              </div>
            </div>

            {/* Connector */}
            <div className={`w-0.5 h-8 ml-5 ${isCompleted('READY') ? 'bg-orange-500' : 'bg-gray-300'}`}></div>

            {/* Step 2 */}
            <div className="flex gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isCompleted('READY') ? 'bg-green-500' : 'bg-gray-300'}`}>
                {isCompleted('READY') ? (
                  <CheckCircle className="w-6 h-6 text-white" />
                ) : (
                  <Package className="w-6 h-6 text-gray-500" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-800">Order Ready</p>
                <p className="text-sm text-gray-500">Ready for pickup</p>
              </div>
            </div>

            {/* Connector */}
            <div className={`w-0.5 h-8 ml-5 ${isCompleted('DELIVERED') ? 'bg-green-500' : 'bg-gray-300'}`}></div>

            {/* Step 3 */}
            <div className="flex gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isCompleted('DELIVERED') ? 'bg-green-600' : 'bg-gray-300'}`}>
                <CheckCircle className={`w-6 h-6 ${isCompleted('DELIVERED') ? 'text-white' : 'text-gray-500'}`} />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-800">Delivered</p>
                <p className="text-sm text-gray-500">Order completed</p>
              </div>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h3 className="font-bold text-lg mb-4 text-gray-800">Order Items</h3>
          <div className="space-y-3">
            {order.items.map(item => (
              <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{item.image}</span>
                  <div>
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                </div>
                <p className="font-bold text-gray-800">₹{item.price * item.quantity}</p>
              </div>
            ))}
          </div>

          <div className="border-t-2 border-gray-200 mt-4 pt-4">
            <div className="flex justify-between items-center">
              <p className="text-xl font-bold text-gray-800">Total Amount</p>
              <p className="text-2xl font-bold text-orange-600">₹{order.total}</p>
            </div>
          </div>
        </div>
        {/* View History Button */}
        <button
          onClick={() => window.location.href = '/order-history'}
          className="w-full py-4 bg-white border-2 border-orange-500 text-orange-500 rounded-lg font-bold hover:bg-orange-50 transition-colors flex items-center justify-center gap-2 mb-3"
        >
          <span>📋</span>
          View Order History
        </button>
        {/* Back Button */}
        <button
          onClick={handleBackToMenu}
          className="w-full py-4 bg-orange-500 text-white rounded-lg font-bold hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
        >
          <Home className="w-5 h-5" />
          Back to Menu
        </button>
      </main>
    </div>
  );
}