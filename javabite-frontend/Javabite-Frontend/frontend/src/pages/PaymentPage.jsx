// PaymentPage.jsx
import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Smartphone, Building, Lock, CheckCircle, ArrowLeft, AlertCircle, Receipt } from 'lucide-react';
import { toast } from 'react-toastify';

function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get order details from navigation state or localStorage
  const [orderDetails, setOrderDetails] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });
  const [upiId, setUpiId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Payment methods
  const paymentMethods = [
    { id: 'card', name: 'Credit/Debit Card', icon: <CreditCard className="h-5 w-5" /> },
    { id: 'upi', name: 'UPI', icon: <Smartphone className="h-5 w-5" /> },
    { id: 'netbanking', name: 'Net Banking', icon: <Building className="h-5 w-5" /> },
  ];

  useEffect(() => {
    // Try to get order details from location state first
    if (location.state?.orderDetails) {
      setOrderDetails(location.state.orderDetails);
      localStorage.setItem('pendingPayment', JSON.stringify(location.state.orderDetails));
    } else {
      // Fallback to localStorage
      const saved = localStorage.getItem('pendingPayment');
      if (saved) {
        setOrderDetails(JSON.parse(saved));
      } else {
        toast.error('No order found for payment');
        navigate('/dashboard');
      }
    }
  }, [location, navigate]);

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    
    return parts.length ? parts.join(' ') : value;
  };

  const formatExpiry = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + (v.length > 2 ? '/' + v.substring(2, 4) : '');
    }
    return v;
  };

  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value);
    setCardDetails({ ...cardDetails, number: formatted });
  };

  const handleExpiryChange = (e) => {
    const formatted = formatExpiry(e.target.value);
    setCardDetails({ ...cardDetails, expiry: formatted });
  };

  const validateCardDetails = () => {
    if (!cardDetails.number || cardDetails.number.replace(/\s/g, '').length !== 16) {
      toast.error('Please enter a valid 16-digit card number');
      return false;
    }
    if (!cardDetails.name.trim()) {
      toast.error('Please enter cardholder name');
      return false;
    }
    if (!cardDetails.expiry || !cardDetails.expiry.includes('/')) {
      toast.error('Please enter valid expiry date (MM/YY)');
      return false;
    }
    if (!cardDetails.cvv || cardDetails.cvv.length !== 3) {
      toast.error('Please enter valid 3-digit CVV');
      return false;
    }
    return true;
  };

  const validateUpi = () => {
    const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
    if (!upiId || !upiRegex.test(upiId)) {
      toast.error('Please enter valid UPI ID (e.g., name@bank)');
      return false;
    }
    return true;
  };

  const handlePayment = async () => {
    if (!orderDetails) {
      toast.error('Order details not found');
      return;
    }

    let isValid = false;
    
    if (selectedMethod === 'card') {
      isValid = validateCardDetails();
    } else if (selectedMethod === 'upi') {
      isValid = validateUpi();
    } else {
      // Net banking - just needs to be selected
      isValid = true;
    }

    if (!isValid) return;

    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      
      // 90% success rate simulation
      if (Math.random() > 0.1) {
        setShowSuccess(true);
        
        // Clear pending payment
        localStorage.removeItem('pendingPayment');
        
        // Store successful payment
        const paymentRecord = {
          orderId: orderDetails.id || `ORD-${Date.now()}`,
          amount: orderDetails.totalAmount || orderDetails.totalPrice || 0,
          method: selectedMethod,
          timestamp: new Date().toISOString(),
          status: 'success'
        };
        
        localStorage.setItem('paymentHistory', 
          JSON.stringify([
            ...JSON.parse(localStorage.getItem('paymentHistory') || '[]'),
            paymentRecord
          ])
        );
      } else {
        toast.error('Payment failed. Please try again or use another method.');
      }
    }, 2000);
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    
    // Redirect based on where payment came from
    if (orderDetails?.fromCart) {
      navigate('/dashboard', { state: { activePage: 'orders' } });
    } else {
      navigate('/dashboard', { state: { activePage: 'order' } });
    }
  };

  if (!orderDetails) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800">Loading payment details...</h2>
        </div>
      </div>
    );
  }

  // Get the exact amount from order details
  const exactAmount = orderDetails.totalAmount || orderDetails.totalPrice || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-900 to-amber-800 text-white py-6 px-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-amber-200 hover:text-amber-100 transition-colors mb-4"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="font-medium">Back to Order</span>
          </button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Secure Payment</h1>
              <p className="text-amber-100 mt-1">Complete your order with secure payment</p>
            </div>
            <div className="text-right">
              <p className="text-amber-200">Order Total</p>
              <p className="text-3xl font-bold">₹{exactAmount.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Payment Methods */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-lg p-6 mb-6"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Lock className="h-5 w-5 text-green-500" />
                Choose Payment Method
              </h2>

              {/* Payment Method Selection */}
              <div className="space-y-3 mb-8">
                {paymentMethods.map((method) => (
                  <motion.button
                    key={method.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`w-full p-4 rounded-xl border-2 flex items-center gap-3 transition-all ${
                      selectedMethod === method.id
                        ? 'border-amber-500 bg-amber-50'
                        : 'border-gray-200 hover:border-amber-300'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${
                      selectedMethod === method.id ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {method.icon}
                    </div>
                    <span className="font-semibold text-gray-800">{method.name}</span>
                    <div className="ml-auto">
                      <div className={`h-4 w-4 rounded-full border-2 ${
                        selectedMethod === method.id
                          ? 'border-amber-500 bg-amber-500'
                          : 'border-gray-300'
                      }`}>
                        {selectedMethod === method.id && (
                          <div className="h-2 w-2 rounded-full bg-white m-0.5" />
                        )}
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Payment Form */}
              <AnimatePresence mode="wait">
                {selectedMethod === 'card' && (
                  <motion.div
                    key="card"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Card Number
                      </label>
                      <input
                        type="text"
                        maxLength="19"
                        value={cardDetails.number}
                        onChange={handleCardNumberChange}
                        placeholder="1234 5678 9012 3456"
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        value={cardDetails.name}
                        onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value.toUpperCase() })}
                        placeholder="JOHN DOE"
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          maxLength="5"
                          value={cardDetails.expiry}
                          onChange={handleExpiryChange}
                          placeholder="MM/YY"
                          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          CVV
                        </label>
                        <input
                          type="password"
                          maxLength="3"
                          value={cardDetails.cvv}
                          onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '') })}
                          placeholder="123"
                          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {selectedMethod === 'upi' && (
                  <motion.div
                    key="upi"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        UPI ID
                      </label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="username@bank"
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition"
                      />
                      <p className="text-sm text-gray-500 mt-2">
                        Enter your UPI ID (e.g., name@icici, name@paytm)
                      </p>
                    </div>

                    <div className="bg-amber-50 rounded-lg p-4">
                      <p className="text-sm text-amber-800">
                        After clicking "Pay Now", you will be redirected to your UPI app for payment confirmation.
                      </p>
                    </div>
                  </motion.div>
                )}

                {selectedMethod === 'netbanking' && (
                  <motion.div
                    key="netbanking"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4"
                  >
                    <div className="bg-amber-50 rounded-lg p-4">
                      <p className="text-amber-800">
                        You will be redirected to your bank's secure payment gateway after clicking "Pay Now".
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak Bank', 'Others'].map((bank) => (
                        <motion.button
                          key={bank}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="p-3 rounded-lg border border-gray-300 hover:border-amber-400 hover:bg-amber-50 transition"
                        >
                          <span className="font-medium text-gray-700">{bank}</span>
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Security Info */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl shadow p-6">
              <div className="flex items-center gap-3 mb-3">
                <Lock className="h-5 w-5 text-green-600" />
                <h3 className="font-bold text-gray-800">Secure Payment Guaranteed</h3>
              </div>
              <p className="text-gray-600 text-sm">
                Your payment is secured with 256-bit SSL encryption. We do not store your card details.
                All transactions are processed through PCI-DSS compliant payment gateways.
              </p>
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl shadow-lg p-6 sticky top-6"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Receipt className="h-5 w-5 text-amber-600" />
                Order Summary
              </h2>
              
              {/* Show items if available */}
              {orderDetails.cartItems && orderDetails.cartItems.length > 0 ? (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Items:</p>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                    {orderDetails.cartItems.map((item, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-gray-600 truncate">{item.name} × {item.quantity}</span>
                        <span className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : orderDetails.singleItem ? (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Item:</p>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{orderDetails.singleItem.name} × {orderDetails.singleItem.quantity}</span>
                    <span className="font-medium">₹{(orderDetails.singleItem.price * orderDetails.singleItem.quantity).toFixed(2)}</span>
                  </div>
                </div>
              ) : null}

              <div className="space-y-3 mb-6 pt-4 border-t">
                {/* Show the exact amount only - no separate tax calculation */}
                <div className="bg-amber-50 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-800">Total Amount</span>
                    <span className="text-2xl font-bold text-green-600">
                      ₹{exactAmount.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    (Inclusive of all taxes and charges)
                  </p>
                </div>
              </div>

              {/* Pay Now Button */}
              <motion.button
                onClick={handlePayment}
                disabled={isProcessing}
                whileHover={{ scale: isProcessing ? 1 : 1.02 }}
                whileTap={{ scale: isProcessing ? 1 : 0.98 }}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                  isProcessing
                    ? 'bg-amber-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700'
                } text-white shadow-lg`}
              >
                {isProcessing ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing Payment...
                  </span>
                ) : (
                  `Pay ₹${exactAmount.toFixed(2)}`
                )}
              </motion.button>

              <p className="text-center text-gray-500 text-sm mt-4">
                By completing this payment, you agree to our Terms of Service and Privacy Policy.
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl"
            >
              <div className="text-center">
                <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="h-10 w-10 text-green-500" />
                </div>
                
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h2>
                <p className="text-gray-600 mb-6">
                  Your payment of <span className="font-bold text-green-600">₹{exactAmount.toFixed(2)}</span> has been processed successfully.
                </p>

                <div className="bg-amber-50 rounded-lg p-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Order ID:</span>
                    <span className="font-mono font-bold text-amber-700">
                      {orderDetails.id || `ORD-${Date.now()}`}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-gray-600">Payment Method:</span>
                    <span className="font-medium text-gray-800 capitalize">{selectedMethod}</span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-gray-600">Amount Paid:</span>
                    <span className="font-bold text-green-600">₹{exactAmount.toFixed(2)}</span>
                  </div>
                </div>

                <motion.button
                  onClick={handleSuccessClose}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-white py-3 rounded-lg font-semibold"
                >
                  Continue to Dashboard
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default PaymentPage;