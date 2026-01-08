import { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Minus } from 'lucide-react';

export default function ShopMenu() {
  const [cart, setCart] = useState({});
  const [shopId, setShopId] = useState(null);

  const menuItems = [
    { id: 1, name: 'Vadapav', price: 15, image: '🥙', description: 'Classic Mumbai street food' },
    { id: 2, name: 'Bhaji', price: 20, image: '🍛', description: 'Spicy mixed vegetable fritters' },
    { id: 3, name: 'Samosa', price: 12, image: '🥟', description: 'Crispy potato samosa' },
    { id: 4, name: 'Chai', price: 10, image: '☕', description: 'Hot masala tea' }
  ];

  // Get shop ID from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('shopId') || '123';
    setShopId(id);
  }, []);

  // Auto-restore cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        setCart(parsedCart);
        console.log('Cart restored from localStorage:', parsedCart);
      } catch (error) {
        console.error('Error restoring cart:', error);
        localStorage.removeItem('cart');
      }
    }
  }, []);

  const addItem = (itemId) => {
    setCart(prev => {
      const newCart = {
        ...prev,
        [itemId]: (prev[itemId] || 0) + 1
      };
      // Auto-save to localStorage
      localStorage.setItem('cart', JSON.stringify(newCart));
      return newCart;
    });
  };

  const removeItem = (itemId) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[itemId] > 1) {
        newCart[itemId]--;
      } else {
        delete newCart[itemId];
      }
      // Auto-save to localStorage
      localStorage.setItem('cart', JSON.stringify(newCart));
      return newCart;
    });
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

  const handlePlaceOrder = () => {
    if (getTotalItems() === 0) {
      alert('Please add items to cart');
      return;
    }

    // Cart is already saved in localStorage by addItem/removeItem
    // Just navigate to cart page
    window.location.href = '/cart';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 pb-32">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto max-w-4xl px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-600">
                Vadapav Shop
              </h1>
              <p className="text-xs sm:text-sm text-gray-500">Shop ID: {shopId}</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => window.location.href = '/order-history'}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                title="Order History"
              >
                <span className="text-2xl">📋</span>
              </button>

              <div className="relative">
                <ShoppingCart className="w-7 h-7 sm:w-8 sm:h-8 text-orange-600" />
                {getTotalItems() > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center font-bold">
                    {getTotalItems()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Cart Restored Message */}
      {getTotalItems() > 0 && (
        <div className="container mx-auto max-w-4xl px-4 pt-4">
          <div className="bg-blue-50 border border-blue-300 rounded-lg p-3 text-center">
            <p className="text-sm text-blue-700">
              🛒 Welcome back! Your cart has {getTotalItems()} {getTotalItems() === 1 ? 'item' : 'items'}
            </p>
          </div>
        </div>
      )}

      {/* Menu Items */}
      <main className="container mx-auto max-w-4xl px-4 py-6">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-800">
          Our Menu
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {menuItems.map(item => (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-md p-4 hover:shadow-xl transition-shadow"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="text-5xl sm:text-6xl">{item.image}</div>
                <div className="flex-1">
                  <h3 className="text-base sm:text-lg font-bold text-gray-800">
                    {item.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-500 mb-1">
                    {item.description}
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-orange-600">
                    ₹{item.price}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3">
                {cart[item.id] > 0 ? (
                  <div className="flex items-center gap-3 w-full">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="flex-1 h-11 sm:h-12 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center hover:bg-orange-200 transition-colors font-bold text-lg"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <span className="w-12 text-center font-bold text-xl text-gray-800">
                      {cart[item.id]}
                    </span>
                    <button
                      onClick={() => addItem(item.id)}
                      className="flex-1 h-11 sm:h-12 rounded-lg bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors font-bold text-lg"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => addItem(item.id)}
                    className="w-full h-11 sm:h-12 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors text-base sm:text-lg"
                  >
                    Add to Cart
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Bottom Cart Bar */}
      {getTotalItems() > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-2xl border-t-4 border-orange-500 z-50">
          <div className="container mx-auto max-w-4xl px-4 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <p className="text-xs sm:text-sm text-gray-600">
                  {getTotalItems()} {getTotalItems() === 1 ? 'item' : 'items'}
                </p>
                <p className="text-xl sm:text-2xl font-bold text-gray-800">
                  ₹{getTotalPrice()}
                </p>
              </div>

              <button 
                onClick={handlePlaceOrder}
                className="px-6 sm:px-8 py-3 sm:py-4 bg-orange-500 text-white rounded-lg font-bold hover:bg-orange-600 transition-colors shadow-lg text-sm sm:text-base"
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