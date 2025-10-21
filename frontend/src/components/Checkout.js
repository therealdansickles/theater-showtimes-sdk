import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import StripeCheckout from './StripeCheckout';
import CryptoCheckout from './CryptoCheckout';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// Load Stripe - You'll need to replace with your actual publishable key
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder');

const Checkout = ({
  movieConfig,
  selectedSeats = [],
  selectedShowtime = {},
  onComplete,
  onCancel
}) => {
  const [paymentMethod, setPaymentMethod] = useState('stripe'); // stripe, crypto_eth, crypto_usdc, crypto_usdt
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const [transactionData, setTransactionData] = useState(null);
  const [cryptoPaymentData, setCryptoPaymentData] = useState(null);

  // User information
  const [userInfo, setUserInfo] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const accentColor = movieConfig?.accent_color || '#ef4444';
  const textColor = movieConfig?.text_color || '#ffffff';
  const backgroundColor = movieConfig?.background_color || '#000000';

  // Calculate total
  const basePrice = movieConfig?.base_ticket_price || 15.00;
  const formatPricing = movieConfig?.format_pricing || {};
  const seatCount = selectedSeats.length;

  let total = basePrice * seatCount;

  // Add format pricing
  if (selectedShowtime.format && formatPricing[selectedShowtime.format]) {
    total += formatPricing[selectedShowtime.format] * seatCount;
  }

  const createTransaction = async () => {
    if (!userInfo.name || !userInfo.email) {
      setError('Please fill in all required fields');
      return;
    }

    if (selectedSeats.length === 0) {
      setError('Please select at least one seat');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${BACKEND_URL}/api/tickets/purchase`, {
        movie_id: movieConfig.id,
        showtime_id: selectedShowtime.id || 'default-showtime',
        theater_id: selectedShowtime.theater_id || 'default-theater',
        seats: selectedSeats,
        user_email: userInfo.email,
        user_name: userInfo.name,
        user_phone: userInfo.phone,
        payment_method: paymentMethod,
        payment_currency: paymentMethod.startsWith('crypto_') ? paymentMethod.replace('crypto_', '').toLowerCase() : 'usd'
      });

      setTransactionData(response.data);

      if (paymentMethod === 'stripe' || paymentMethod === 'apple_pay') {
        setClientSecret(response.data.payment_client_secret);
      } else if (paymentMethod.startsWith('crypto_')) {
        setCryptoPaymentData({
          address: response.data.crypto_payment_address,
          amount: response.data.crypto_amount,
          token: response.data.crypto_token
        });
      }

      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create transaction');
      setLoading(false);
    }
  };

  const paymentMethods = [
    { id: 'stripe', name: 'Credit/Debit Card', icon: '💳', description: 'Visa, Mastercard, Amex' },
    { id: 'apple_pay', name: 'Apple Pay', icon: '', description: 'Pay with Apple Pay' },
    { id: 'crypto_eth', name: 'Ethereum', icon: '⟠', description: 'Pay with ETH' },
    { id: 'crypto_usdc', name: 'USDC', icon: '💵', description: 'USD Coin stablecoin' },
    { id: 'crypto_usdt', name: 'USDT', icon: '💵', description: 'Tether stablecoin' }
  ];

  return (
    <div className="min-h-screen py-12 px-4" style={{ backgroundColor }}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4" style={{ color: textColor }}>
            Complete Your Purchase
          </h1>
          <p className="text-lg opacity-80" style={{ color: textColor }}>
            {movieConfig?.movie_title}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white bg-opacity-5 rounded-xl p-6 border border-white border-opacity-10">
              <h2 className="text-xl font-semibold mb-4" style={{ color: textColor }}>
                Order Summary
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between" style={{ color: textColor }}>
                  <span className="opacity-70">Movie</span>
                  <span className="font-medium">{movieConfig?.movie_title}</span>
                </div>

                <div className="flex justify-between" style={{ color: textColor }}>
                  <span className="opacity-70">Seats</span>
                  <span className="font-medium">{selectedSeats.join(', ')}</span>
                </div>

                <div className="flex justify-between" style={{ color: textColor }}>
                  <span className="opacity-70">Showtime</span>
                  <span className="font-medium">{selectedShowtime.time || 'TBD'}</span>
                </div>

                <div className="flex justify-between" style={{ color: textColor }}>
                  <span className="opacity-70">Format</span>
                  <span className="font-medium">{selectedShowtime.format || 'Standard'}</span>
                </div>

                <div className="border-t border-white border-opacity-20 pt-3 mt-3">
                  <div className="flex justify-between text-xl font-bold" style={{ color: accentColor }}>
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Payment Form */}
          <div className="lg:col-span-2">
            {!transactionData ? (
              <>
                {/* User Information */}
                <div className="bg-white bg-opacity-5 rounded-xl p-6 border border-white border-opacity-10 mb-6">
                  <h2 className="text-xl font-semibold mb-4" style={{ color: textColor }}>
                    Contact Information
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={userInfo.name}
                        onChange={(e) => setUserInfo({ ...userInfo, name: e.target.value })}
                        className="w-full px-4 py-3 rounded-lg bg-white bg-opacity-10 border border-white border-opacity-20 text-white placeholder-white placeholder-opacity-50 focus:outline-none focus:border-opacity-50"
                        placeholder="John Doe"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                        Email *
                      </label>
                      <input
                        type="email"
                        value={userInfo.email}
                        onChange={(e) => setUserInfo({ ...userInfo, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-lg bg-white bg-opacity-10 border border-white border-opacity-20 text-white placeholder-white placeholder-opacity-50 focus:outline-none focus:border-opacity-50"
                        placeholder="john@example.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: textColor }}>
                        Phone (Optional)
                      </label>
                      <input
                        type="tel"
                        value={userInfo.phone}
                        onChange={(e) => setUserInfo({ ...userInfo, phone: e.target.value })}
                        className="w-full px-4 py-3 rounded-lg bg-white bg-opacity-10 border border-white border-opacity-20 text-white placeholder-white placeholder-opacity-50 focus:outline-none focus:border-opacity-50"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Method Selection */}
                <div className="bg-white bg-opacity-5 rounded-xl p-6 border border-white border-opacity-10 mb-6">
                  <h2 className="text-xl font-semibold mb-4" style={{ color: textColor }}>
                    Payment Method
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {paymentMethods.map((method) => (
                      <button
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id)}
                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                          paymentMethod === method.id
                            ? 'border-opacity-100'
                            : 'border-opacity-20 hover:border-opacity-40'
                        }`}
                        style={{
                          borderColor: paymentMethod === method.id ? accentColor : 'rgba(255,255,255,0.2)',
                          backgroundColor: paymentMethod === method.id ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)'
                        }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-2xl">{method.icon}</span>
                          {paymentMethod === method.id && (
                            <span className="text-lg">✓</span>
                          )}
                        </div>
                        <div className="font-semibold" style={{ color: textColor }}>
                          {method.name}
                        </div>
                        <div className="text-sm opacity-70" style={{ color: textColor }}>
                          {method.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Continue Button */}
                <button
                  onClick={createTransaction}
                  disabled={loading || !userInfo.name || !userInfo.email}
                  className="w-full py-4 rounded-lg font-semibold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
                  style={{
                    backgroundColor: accentColor,
                    color: 'white'
                  }}
                >
                  {loading ? 'Processing...' : 'Continue to Payment'}
                </button>

                {error && (
                  <div className="mt-4 p-4 rounded-lg bg-red-500 bg-opacity-20 border border-red-500 text-red-200">
                    {error}
                  </div>
                )}
              </>
            ) : (
              <>
                {/* Payment Form */}
                {(paymentMethod === 'stripe' || paymentMethod === 'apple_pay') && clientSecret && (
                  <Elements stripe={stripePromise} options={{ clientSecret }}>
                    <StripeCheckout
                      clientSecret={clientSecret}
                      transactionData={transactionData}
                      movieConfig={movieConfig}
                      onComplete={onComplete}
                      onCancel={() => {
                        setTransactionData(null);
                        setClientSecret(null);
                      }}
                    />
                  </Elements>
                )}

                {paymentMethod.startsWith('crypto_') && cryptoPaymentData && (
                  <CryptoCheckout
                    paymentData={cryptoPaymentData}
                    transactionData={transactionData}
                    movieConfig={movieConfig}
                    onComplete={onComplete}
                    onCancel={() => {
                      setTransactionData(null);
                      setCryptoPaymentData(null);
                    }}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
