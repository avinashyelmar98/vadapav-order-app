import { useState, useEffect } from 'react';
import { ArrowLeft, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';

export default function Cart() {
  const [cart, setCart] = useState({});
  const [menuItems] = useState([
    { id: 1, name: 'Vadapav', price: 15, image: '🥙' },
    { id: 2, name: 'Bhaji', price: 20, image: '🍛' },
    { id: 3, name: 'Samosa', price: 12, image: '🥟' },
    { id: 4, name: 'Chai', price: 10, image: '☕' }
  ]);

  useEffect(() => {
    // Load cart from localStorage
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  const updateCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const addItem = (itemId) => {
    const newCart = {
      ...cart,
      [itemId]: (cart[itemId] || 0) + 1
    };
    updateCart(newCart);
  };

  const removeItem = (itemId) => {
    const newCart = { ...cart };
    if (newCart[itemId] > 1) {
      newCart[itemId]--;
    } else {
      delete newCart[itemId];
    }
    updateCart(newCart);
  };

  const deleteItem = (itemId) => {
    const newCart = { ...cart };
    delete newCart[itemId];
    updateCart(newCart);
  };

  const getTotalItems = () => {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  };

  const getTotalPrice = () => {
    return Object.entries(cart).reduce((sum, [itemId, qty]) => {
      const item = menuItems.find(i => i.id === parseInt(itemId));
      return sum + (item ? item.price * qty : 0);
    }, 0);
  };

  const getCartItems = () => {
    return Object.entries(cart).map(([itemId, qty]) => {
      const item = menuItems.find(i => i.id === parseInt(itemId));
      return item ? { ...item, quantity: qty } : null;
    }).filter(Boolean);
  };

  const handlePlaceOrder = () => {
    if (getTotalItems() === 0) {
      alert('Your cart is empty!');
      return;
    }

    // Create order object
    const orderTime = new Date().toLocaleString();
    const orderId = 'ORD-' + Date.now();

    const items = Object.entries(cart).map(([itemId, qty]) => {
      const item = menuItems.find(i => i.id === parseInt(itemId));
      return item ? { ...item, quantity: qty } : null;
    }).filter(Boolean);

    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const newOrder = {
      orderId: orderId,
      items: items,
      total: total,
      status: 'PENDING',
      paymentStatus: 'PENDING',
      orderTime: orderTime
    };

    // Save order to localStorage
    localStorage.setItem('lastOrder', JSON.stringify(newOrder));

    // Save cart to localStorage (ensure it's saved)
    localStorage.setItem('cart', JSON.stringify(cart));

    // Navigate to payment page
    window.location.href = '/payment';
  };

  const handleBackToMenu = () => {
    window.location.href = '/';
  };

  const cartItems = getCartItems();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 pb-32">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto max-w-4xl px-4 py-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={handleBackToMenu}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-700" />
            </button>
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
                Your Cart
              </h1>
              <p className="text-sm text-gray-500">
                {getTotalItems()} {getTotalItems() === 1 ? 'item' : 'items'}
              </p>
            </div>
            <ShoppingBag className="w-7 h-7 text-orange-600" />
          </div>
        </div>
      </header>

      {/* Cart Items */}
      <main className="container mx-auto max-w-4xl px-4 py-6">
        {cartItems.length === 0 ? (
          // Empty Cart
          <div className="text-center py-16">
            <div className="text-8xl mb-4">🛒</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Your cart is empty
            </h2>
            <p className="text-gray-600 mb-6">
              Add some delicious items to get started!
            </p>
            <button
              onClick={handleBackToMenu}
              className="px-8 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          // Cart Items List
          <div className="space-y-4">
            {cartItems.map(item => (
              <div 
                key={item.id}
                className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center gap-4">
                  {/* Item Image & Info */}
                  <div className="text-5xl">{item.image}</div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800">
                      {item.name}
                    </h3>
                    <p className="text-orange-600 font-bold">₹{item.price}</p>
                    <p className="text-sm text-gray-500">
                      Subtotal: ₹{item.price * item.quantity}
                    </p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex flex-col sm:flex-row items-center gap-2">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center hover:bg-orange-200 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center font-bold text-lg">
                        {item.quantity}
                      </span>
                      <button 
                        onClick={() => addItem(item.id)}
                        className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => deleteItem(item.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bill Summary */}
        {cartItems.length > 0 && (
          <div className="mt-6 bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Bill Summary
            </h3>
            
            <div className="space-y-3">
              {/* Item Total */}
              <div className="flex justify-between text-gray-700">
                <span>Item Total</span>
                <span>₹{getTotalPrice()}</span>
              </div>

              {/* Taxes */}
              <div className="flex justify-between text-gray-700">
                <span>Taxes & Charges</span>
                <span>₹0</span>
              </div>

              {/* Divider */}
              <div className="border-t border-gray-200 my-3"></div>

              {/* Grand Total */}
              <div className="flex justify-between text-xl font-bold text-gray-800">
                <span>Total Amount</span>
                <span className="text-orange-600">₹{getTotalPrice()}</span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Action Bar */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-2xl border-t-4 border-orange-500 z-50">
          <div className="container mx-auto max-w-4xl px-4 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-gray-600">Total Amount</p>
                <p className="text-2xl font-bold text-gray-800">₹{getTotalPrice()}</p>
              </div>
              <button 
                onClick={handlePlaceOrder}
                className="px-8 py-4 bg-orange-500 text-white rounded-lg font-bold hover:bg-orange-600 transition-colors shadow-lg text-lg"
              >
                Place Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}