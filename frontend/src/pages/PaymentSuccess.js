import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

const PaymentSuccess = ({ movieConfig }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [transactionData, setTransactionData] = useState(null);
  const [error, setError] = useState(null);

  const accentColor = movieConfig?.accent_color || '#ef4444';
  const textColor = movieConfig?.text_color || '#ffffff';
  const backgroundColor = movieConfig?.background_color || '#000000';

  // Get transaction ID from URL params or local storage
  const transactionId = searchParams.get('transaction_id') ||
                        localStorage.getItem('last_transaction_id');

  useEffect(() => {
    if (transactionId) {
      fetchTransactionDetails();
    } else {
      setError('No transaction ID found');
      setLoading(false);
    }
  }, [transactionId]);

  const fetchTransactionDetails = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/tickets/transaction/${transactionId}`);
      setTransactionData(response.data);
      setLoading(false);

      // Clear from local storage
      localStorage.removeItem('last_transaction_id');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load transaction details');
      setLoading(false);
    }
  };

  const downloadTicket = () => {
    // TODO: Implement ticket PDF generation
    alert('Ticket download feature coming soon!');
  };

  const addToCalendar = () => {
    // TODO: Implement calendar integration
    alert('Calendar integration coming soon!');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 mx-auto mb-4"
               style={{ borderColor: accentColor }}></div>
          <p className="text-lg" style={{ color: textColor }}>
            Loading your confirmation...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor }}>
        <div className="max-w-md w-full p-8 bg-red-500 bg-opacity-20 rounded-xl border border-red-500">
          <div className="text-6xl text-center mb-4">❌</div>
          <h1 className="text-2xl font-bold text-center mb-4" style={{ color: textColor }}>
            Error Loading Transaction
          </h1>
          <p className="text-center mb-6 text-red-200">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 rounded-lg font-semibold"
            style={{ backgroundColor: accentColor, color: 'white' }}
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4" style={{ backgroundColor }}>
      <div className="max-w-3xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="text-8xl mb-6 animate-bounce">🎉</div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: textColor }}>
            Purchase Complete!
          </h1>
          <p className="text-xl opacity-80" style={{ color: textColor }}>
            Your tickets are confirmed and ready
          </p>
        </div>

        {/* Confirmation Card */}
        <div className="bg-white bg-opacity-5 rounded-2xl p-8 border border-white border-opacity-10 mb-6">
          {/* Confirmation Code */}
          <div className="text-center mb-8 pb-8 border-b border-white border-opacity-10">
            <div className="text-sm opacity-70 mb-2" style={{ color: textColor }}>
              Confirmation Code
            </div>
            <div className="text-4xl font-bold tracking-wider" style={{ color: accentColor }}>
              {transactionData?.confirmation_code}
            </div>
            <div className="text-sm opacity-70 mt-2" style={{ color: textColor }}>
              Show this code at the theater
            </div>
          </div>

          {/* Order Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: textColor }}>
                Order Details
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between" style={{ color: textColor }}>
                  <span className="opacity-70">Status</span>
                  <span className="font-semibold capitalize">
                    {transactionData?.status?.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex justify-between" style={{ color: textColor }}>
                  <span className="opacity-70">Total Amount</span>
                  <span className="font-semibold">
                    ${transactionData?.total_amount?.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between" style={{ color: textColor }}>
                  <span className="opacity-70">Number of Tickets</span>
                  <span className="font-semibold">
                    {transactionData?.tickets?.length || 0}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: textColor }}>
                Tickets
              </h3>
              <div className="space-y-2">
                {transactionData?.tickets?.map((ticket, index) => (
                  <div
                    key={ticket.id}
                    className="p-3 bg-white bg-opacity-5 rounded-lg"
                    style={{ color: textColor }}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-semibold">Seat {ticket.seat}</div>
                        <div className="text-sm opacity-70">
                          {ticket.movie_title}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">${ticket.price?.toFixed(2)}</div>
                        <div className="text-xs opacity-70">
                          {ticket.status}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={downloadTicket}
              className="py-4 px-6 rounded-lg font-semibold transition-all hover:scale-105 flex items-center justify-center gap-2"
              style={{
                backgroundColor: accentColor,
                color: 'white'
              }}
            >
              <span>📥</span>
              <span>Download Tickets</span>
            </button>

            <button
              onClick={addToCalendar}
              className="py-4 px-6 rounded-lg font-semibold transition-all hover:scale-105 flex items-center justify-center gap-2 border-2 border-white border-opacity-20"
              style={{ color: textColor }}
            >
              <span>📅</span>
              <span>Add to Calendar</span>
            </button>
          </div>
        </div>

        {/* Email Confirmation Notice */}
        <div className="bg-blue-500 bg-opacity-20 rounded-xl p-6 border border-blue-500 border-opacity-50 mb-6">
          <div className="flex items-start gap-4">
            <div className="text-3xl">📧</div>
            <div>
              <h3 className="font-semibold mb-2" style={{ color: textColor }}>
                Confirmation Email Sent
              </h3>
              <p className="text-sm opacity-80" style={{ color: textColor }}>
                We've sent your tickets and confirmation details to your email address.
                Please check your inbox and spam folder.
              </p>
            </div>
          </div>
        </div>

        {/* What's Next */}
        <div className="bg-white bg-opacity-5 rounded-xl p-6 border border-white border-opacity-10 mb-6">
          <h3 className="text-xl font-semibold mb-4" style={{ color: textColor }}>
            What's Next?
          </h3>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="text-2xl">1️⃣</div>
              <div>
                <div className="font-semibold mb-1" style={{ color: textColor }}>
                  Save Your Confirmation Code
                </div>
                <p className="text-sm opacity-80" style={{ color: textColor }}>
                  Take a screenshot or write down your confirmation code: {transactionData?.confirmation_code}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="text-2xl">2️⃣</div>
              <div>
                <div className="font-semibold mb-1" style={{ color: textColor }}>
                  Arrive Early
                </div>
                <p className="text-sm opacity-80" style={{ color: textColor }}>
                  We recommend arriving 15-30 minutes before showtime to collect your tickets
                  and get snacks.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="text-2xl">3️⃣</div>
              <div>
                <div className="font-semibold mb-1" style={{ color: textColor }}>
                  Enjoy the Show!
                </div>
                <p className="text-sm opacity-80" style={{ color: textColor }}>
                  Present your confirmation code at the box office or scan it at the kiosk.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/')}
            className="py-4 px-6 rounded-lg font-semibold transition-all hover:scale-105 border-2 border-white border-opacity-20"
            style={{ color: textColor }}
          >
            ← Back to Home
          </button>

          <button
            onClick={() => window.print()}
            className="py-4 px-6 rounded-lg font-semibold transition-all hover:scale-105 border-2 border-white border-opacity-20"
            style={{ color: textColor }}
          >
            🖨️ Print Confirmation
          </button>
        </div>

        {/* Litebeem Integration Notice (if applicable) */}
        {movieConfig?.social_links?.website?.includes('litebeem') && (
          <div className="mt-6 bg-gradient-to-r from-purple-500 to-pink-500 bg-opacity-20 rounded-xl p-6 border border-purple-500 border-opacity-50">
            <div className="flex items-start gap-4">
              <div className="text-3xl">🎬</div>
              <div>
                <h3 className="font-semibold mb-2" style={{ color: textColor }}>
                  Create & Share on Litebeem
                </h3>
                <p className="text-sm opacity-80 mb-4" style={{ color: textColor }}>
                  Unlock exclusive media clips and create your own remixes from this film!
                </p>
                <a
                  href="https://litebeem.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-2 px-6 rounded-lg font-semibold transition-all hover:scale-105"
                  style={{
                    backgroundColor: accentColor,
                    color: 'white'
                  }}
                >
                  Go to Litebeem →
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccess;
