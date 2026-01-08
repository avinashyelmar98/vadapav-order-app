import { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle, XCircle, Loader, CreditCard } from 'lucide-react';

export default function Payment() {
  const [order, setOrder] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('pending'); // pending, processing, success, failed
  const [upiId, setUpiId] = useState('');

  const paymentMethods = [
    { id: 'phonepe', name: 'PhonePe', icon: '📱', color: 'bg-purple-500', upiId: 'merchant@ybl' },
    { id: 'paytm', name: 'Paytm', icon: '💳', color: 'bg-blue-500', upiId: 'merchant@paytm' },
    { id: 'googlepay', name: 'Google Pay', icon: '🔵', color: 'bg-green-500', upiId: 'merchant@okaxis' },
    { id: 'other', name: 'Other UPI', icon: '💰', color: 'bg-gray-500', upiId: '' }
  ];

  useEffect(() => {
    const savedOrder = localStorage.getItem('lastOrder');
    if (savedOrder) {
      setOrder(JSON.parse(savedOrder));
    } else {
      // If no order, redirect to menu
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    }
  }, []);

  const handlePaymentMethodSelect = (method) => {
    setSelectedMethod(method.id);
    if (method.id !== 'other') {
      setUpiId(method.upiId);
    }
  };

  const generateUPILink = () => {
    if (!order) return '';

    const merchantUPI = upiId || 'merchant@ybl';
    const merchantName = 'VadapavShop';
    const amount = order.total.toFixed(2);
    const transactionNote = `Order ${order.orderId}`;

    // UPI Deep Link Format
    return `upi://pay?pa=${merchantUPI}&pn=${merchantName}&am=${amount}&tn=${transactionNote}&cu=INR`;
  };

  const handlePayNow = () => {
    if (!selectedMethod) {
      alert('Please select a payment method');
      return;
    }

    if (selectedMethod === 'other' && !upiId) {
      alert('Please enter UPI ID');
      return;
    }

    setPaymentStatus('processing');

    // Simulate payment processing
    setTimeout(() => {
      // 90% success rate simulation
      const isSuccess = Math.random() > 0.1;

      if (isSuccess) {
        setPaymentStatus('success');

        // Update order status to PAID
        const updatedOrder = { ...order, paymentStatus: 'PAID' };
        localStorage.setItem('lastOrder', JSON.stringify(updatedOrder));

        // Redirect to order status after 2 seconds
        setTimeout(() => {
          window.location.href = '/order-status';
        }, 2000);
      } else {
        setPaymentStatus('failed');
      }
    }, 3000);
  };

  const handleRetry = () => {
    setPaymentStatus('pending');
    setSelectedMethod('');
    setUpiId('');
  };

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  // Payment Success Screen
  if (paymentStatus === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h2>
            <p className="text-gray-600">Your order has been confirmed</p>
          </div>

          <div className="bg-green-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600 mb-1">Transaction ID</p>
            <p className="font-mono text-lg font-semibold text-green-700">
              TXN{Date.now().toString().slice(-8)}
            </p>
          </div>

          <div className="text-left mb-6">
            <p className="text-sm text-gray-600 mb-2">Amount Paid</p>
            <p className="text-3xl font-bold text-gray-800">₹{order.total}</p>
          </div>

          <p className="text-sm text-gray-500 mb-4">
            Redirecting to order tracking...
          </p>

          <Loader className="w-6 h-6 text-green-500 animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  // Payment Failed Screen
  if (paymentStatus === 'failed') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Failed</h2>
            <p className="text-gray-600">Something went wrong with your payment</p>
          </div>

          <div className="bg-red-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-red-600">
              Your payment could not be processed. Please try again or use a different payment method.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleRetry}
              className="flex-1 bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
            >
              Retry Payment
            </button>
            <button
              onClick={() => window.location.href = '/'}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Payment Processing Screen
  if (paymentStatus === 'processing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <Loader className="w-16 h-16 text-orange-500 animate-spin mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Processing Payment...</h2>
          <p className="text-gray-600 mb-4">Please wait while we confirm your payment</p>

          <div className="bg-orange-50 rounded-lg p-4">
            <p className="text-sm text-orange-700">
              Do not close this window or press back button
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Main Payment Screen
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => window.location.href = '/cart'}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Payment</h1>
            <p className="text-sm text-gray-500">Choose payment method</p>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-2xl mx-auto p-4 pb-32">
        {/* Order Summary */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="font-semibold text-gray-800 mb-3">Order Summary</h3>
          <div className="space-y-2 mb-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {item.name} × {item.quantity}
                </span>
                <span className="font-semibold text-gray-800">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 flex justify-between items-center">
            <span className="text-lg font-bold text-gray-800">Total Amount</span>
            <span className="text-2xl font-bold text-orange-600">₹{order.total}</span>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="font-semibold text-gray-800 mb-4">Select Payment Method</h3>

          <div className="space-y-3">
            {paymentMethods.map((method) => (
              <button
                key={method.id}
                onClick={() => handlePaymentMethodSelect(method)}
                className={`w-full flex items-center gap-4 p-4 rounded-lg border-2 transition-all ${
                  selectedMethod === method.id
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`w-12 h-12 ${method.color} rounded-full flex items-center justify-center text-2xl`}>
                  {method.icon}
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold text-gray-800">{method.name}</p>
                  <p className="text-xs text-gray-500">UPI Payment</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  selectedMethod === method.id
                    ? 'border-orange-500 bg-orange-500'
                    : 'border-gray-300'
                }`}>
                  {selectedMethod === method.id && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Custom UPI ID Input */}
          {selectedMethod === 'other' && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter UPI ID
              </label>
              <input
                type="text"
                placeholder="example@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              />
            </div>
          )}
        </div>

        {/* UPI Link (Development Helper) */}
        {selectedMethod && (
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-800 font-medium mb-2">
              🔗 UPI Payment Link Generated
            </p>
            <p className="text-xs text-blue-600 break-all font-mono">
              {generateUPILink()}
            </p>
            <p className="text-xs text-blue-600 mt-2">
              In production, this will open your UPI app
            </p>
          </div>
        )}

        {/* Payment Info */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            <span className="font-semibold">Note:</span> You will be redirected to your selected UPI app to complete the payment securely.
          </p>
        </div>
      </div>

      {/* Bottom Payment Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg">
        <div className="max-w-2xl mx-auto p-4">
          <button
            onClick={handlePayNow}
            disabled={!selectedMethod || (selectedMethod === 'other' && !upiId)}
            className={`w-full py-4 rounded-lg font-bold text-lg transition-all flex items-center justify-center gap-2 ${
              selectedMethod && (selectedMethod !== 'other' || upiId)
                ? 'bg-orange-500 text-white hover:bg-orange-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <CreditCard className="w-6 h-6" />
            Pay ₹{order.total}
          </button>
        </div>
      </div>
    </div>
  );
}