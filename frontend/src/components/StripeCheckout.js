import React, { useState } from 'react';
import {
  PaymentElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';

const StripeCheckout = ({
  clientSecret,
  transactionData,
  movieConfig,
  onComplete,
  onCancel
}) => {
  const stripe = useStripe();
  const elements = useElements();

  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState(null);

  const accentColor = movieConfig?.accent_color || '#ef4444';
  const textColor = movieConfig?.text_color || '#ffffff';

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setMessage(null);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        // Return URL after successful payment
        return_url: window.location.origin + '/payment/success',
      },
      redirect: 'if_required'
    });

    if (error) {
      setMessage(error.message);
      setIsProcessing(false);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      setMessage('Payment successful!');
      setIsProcessing(false);

      // Call onComplete callback
      if (onComplete) {
        onComplete({
          transactionId: transactionData.transaction_id,
          confirmationCode: transactionData.confirmation_code,
          paymentIntentId: paymentIntent.id
        });
      }
    }
  };

  const paymentElementOptions = {
    layout: 'tabs',
    paymentMethodOrder: ['card', 'apple_pay', 'google_pay']
  };

  return (
    <div className="bg-white bg-opacity-5 rounded-xl p-6 border border-white border-opacity-10">
      <h2 className="text-xl font-semibold mb-6" style={{ color: textColor }}>
        Payment Details
      </h2>

      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <PaymentElement
            options={paymentElementOptions}
            className="stripe-payment-element"
          />
        </div>

        {message && (
          <div className={`mb-4 p-4 rounded-lg ${
            message.includes('successful')
              ? 'bg-green-500 bg-opacity-20 border border-green-500 text-green-200'
              : 'bg-red-500 bg-opacity-20 border border-red-500 text-red-200'
          }`}>
            {message}
          </div>
        )}

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isProcessing || !stripe || !elements}
            className="flex-1 py-4 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
            style={{
              backgroundColor: accentColor,
              color: 'white'
            }}
          >
            {isProcessing ? 'Processing...' : `Pay $${transactionData.total_amount.toFixed(2)}`}
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            className="px-6 py-4 rounded-lg font-semibold transition-all border-2 border-white border-opacity-20 hover:border-opacity-40"
            style={{ color: textColor }}
          >
            Cancel
          </button>
        </div>
      </form>

      {/* Security badges */}
      <div className="mt-6 pt-6 border-t border-white border-opacity-10">
        <div className="flex items-center justify-center gap-4 text-sm opacity-70" style={{ color: textColor }}>
          <span>🔒 Secure payment</span>
          <span>•</span>
          <span>256-bit encryption</span>
          <span>•</span>
          <span>PCI compliant</span>
        </div>
      </div>

      <style jsx>{`
        .stripe-payment-element {
          padding: 12px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 8px;
        }
      `}</style>
    </div>
  );
};

export default StripeCheckout;
