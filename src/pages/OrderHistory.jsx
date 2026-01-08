import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, CheckCircle, Package, ChevronRight } from 'lucide-react';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    // Load all orders from localStorage
    const orderHistory = localStorage.getItem('orderHistory');
    if (orderHistory) {
      const parsedOrders = JSON.parse(orderHistory);
      // Sort by date (newest first)
      const sortedOrders = parsedOrders.sort((a, b) =>
        new Date(b.orderTime) - new Date(a.orderTime)
      );
      setOrders(sortedOrders);
    }
  }, []);

  const getStatusIcon = (status) => {
    if (status === 'PREPARING') return <Clock className="w-5 h-5 text-orange-500" />;
    if (status === 'READY') return <Package className="w-5 h-5 text-green-500" />;
    return <CheckCircle className="w-5 h-5 text-green-600" />;
  };

  const getStatusText = (status) => {
    if (status === 'PREPARING') return 'Preparing';
    if (status === 'READY') return 'Ready';
    return 'Delivered';
  };

  const getStatusColor = (status) => {
    if (status === 'PREPARING') return 'bg-orange-100 text-orange-700 border-orange-300';
    if (status === 'READY') return 'bg-green-100 text-green-700 border-green-300';
    return 'bg-green-100 text-green-700 border-green-300';
  };

  const viewOrderDetails = (orderId) => {
    // Save selected order to view
    const selectedOrder = orders.find(o => o.orderId === orderId);
    if (selectedOrder) {
      localStorage.setItem('lastOrder', JSON.stringify(selectedOrder));
      window.location.href = '/order-status';
    }
  };

  const handleBackToMenu = () => {
    window.location.href = '/';
  };

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all order history?')) {
      localStorage.removeItem('orderHistory');
      setOrders([]);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50">
        <header className="bg-white shadow-md sticky top-0 z-50">
          <div className="container mx-auto max-w-4xl px-4 py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={handleBackToMenu}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-gray-700" />
              </button>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Order History</h1>
            </div>
          </div>
        </header>

        <div className="flex items-center justify-center min-h-[70vh] px-4">
          <div className="text-center">
            <div className="text-8xl mb-4">📋</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No Orders Yet</h2>
            <p className="text-gray-600 mb-6">Your order history will appear here</p>
            <button
              onClick={handleBackToMenu}
              className="px-8 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors"
            >
              Browse Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 pb-6">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto max-w-4xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={handleBackToMenu}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-gray-700" />
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Order History</h1>
                <p className="text-sm text-gray-500">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</p>
              </div>
            </div>
            <button
              onClick={clearHistory}
              className="text-sm text-red-500 hover:text-red-700 font-medium"
            >
              Clear All
            </button>
          </div>
        </div>
      </header>

      {/* Orders List */}
      <main className="container mx-auto max-w-4xl px-4 py-6">
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.orderId}
              onClick={() => viewOrderDetails(order.orderId)}
              className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition-all cursor-pointer"
            >
              {/* Order Header */}
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="text-sm text-gray-500">Order ID</p>
                  <p className="font-bold text-gray-800">{order.orderId}</p>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${getStatusColor(order.status)}`}>
                  {getStatusIcon(order.status)}
                  <span className="text-sm font-medium">{getStatusText(order.status)}</span>
                </div>
              </div>

              {/* Order Time */}
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                <Clock className="w-4 h-4" />
                <span>{order.orderTime}</span>
              </div>

              {/* Order Items Summary */}
              <div className="flex items-center gap-2 mb-3">
                {order.items.slice(0, 3).map((item, idx) => (
                  <span key={idx} className="text-2xl">{item.image}</span>
                ))}
                {order.items.length > 3 && (
                  <span className="text-sm text-gray-500">+{order.items.length - 3} more</span>
                )}
              </div>

              {/* Items Text */}
              <p className="text-sm text-gray-600 mb-3">
                {order.items.map(item => `${item.name} x${item.quantity}`).join(', ')}
              </p>

              {/* Footer */}
              <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                <div>
                  <p className="text-sm text-gray-500">Total Amount</p>
                  <p className="text-xl font-bold text-orange-600">₹{order.total}</p>
                </div>
                <button className="flex items-center gap-1 text-orange-600 font-medium hover:text-orange-700">
                  <span className="text-sm">View Details</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}