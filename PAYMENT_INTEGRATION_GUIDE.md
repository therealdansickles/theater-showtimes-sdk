# Payment Integration Guide

## Overview

Your theater showtimes app now supports multiple payment methods:
- **Stripe** (Credit/Debit Cards, Apple Pay, Google Pay)
- **Cryptocurrency** (Ethereum, USDC, USDT)
- **Litebeem Integration** (placeholder for future features)

## 🚀 Quick Start

### 1. Backend Setup

#### Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

This will install:
- `stripe==8.0.0` - Stripe payment processing
- `web3==6.15.1` - Ethereum/crypto integration

#### Configure Environment Variables

Update `backend/.env` with your credentials:

```bash
# Stripe Configuration (REQUIRED)
STRIPE_SECRET_KEY=sk_test_your_actual_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_actual_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Crypto Configuration (Optional)
ENABLE_CRYPTO_PAYMENTS=true
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/your_infura_key
POLYGON_RPC_URL=https://polygon-rpc.com
ACCEPTED_TOKENS=ETH,USDC,USDT,MATIC

# Litebeem Integration (Coming Soon)
LITEBEEM_API_URL=https://api.litebeem.com
LITEBEEM_API_KEY=your_api_key_here
LITEBEEM_WEBHOOK_SECRET=your_webhook_secret
```

### 2. Frontend Setup

#### Install Dependencies
```bash
cd frontend
yarn install
```

This will install:
- `@stripe/stripe-js` - Stripe JavaScript SDK
- `@stripe/react-stripe-js` - Stripe React components
- `ethers` - Ethereum library for Web3 wallets
- `wagmi` & `viem` - Modern Web3 React hooks
- `@web3modal/wagmi` - Wallet connection modal

#### Configure Environment Variables

Create/update `frontend/.env`:

```bash
# Backend API URL
REACT_APP_BACKEND_URL=http://localhost:8001

# Stripe Publishable Key (client-side safe)
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_actual_publishable_key
```

## 📋 Getting Your Stripe Keys

### Step 1: Create/Login to Stripe Account
1. Go to https://dashboard.stripe.com/register
2. Complete your account setup

### Step 2: Get API Keys
1. Navigate to **Developers** → **API keys**
2. Copy your **Publishable key** (starts with `pk_test_`)
3. Reveal and copy your **Secret key** (starts with `sk_test_`)

### Step 3: Set Up Webhooks (for production)
1. Go to **Developers** → **Webhooks**
2. Click **Add endpoint**
3. Enter your endpoint URL: `https://your-domain.com/api/tickets/webhook/stripe`
4. Select events to listen to:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
5. Copy the **Signing secret** (starts with `whsec_`)

## 🎨 Frontend Integration

### Using the Checkout Component

```jsx
import React, { useState } from 'react';
import Checkout from './components/Checkout';

function App() {
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState(['A1', 'A2']);

  const movieConfig = {
    id: 'movie-123',
    movie_title: 'My Awesome Film',
    base_ticket_price: 15.00,
    format_pricing: {
      'IMAX': 5.00,
      '4DX': 8.00,
      'DOLBY': 3.00
    },
    accent_color: '#ef4444',
    text_color: '#ffffff',
    background_color: '#000000'
  };

  const selectedShowtime = {
    id: 'showtime-456',
    theater_id: 'theater-789',
    time: '7:00 PM',
    format: 'IMAX'
  };

  const handlePaymentComplete = (data) => {
    console.log('Payment completed!', data);
    // Handle successful payment
    // - Show confirmation
    // - Send tickets via email
    // - Redirect to success page
  };

  return (
    <div>
      {showCheckout ? (
        <Checkout
          movieConfig={movieConfig}
          selectedSeats={selectedSeats}
          selectedShowtime={selectedShowtime}
          onComplete={handlePaymentComplete}
          onCancel={() => setShowCheckout(false)}
        />
      ) : (
        <button onClick={() => setShowCheckout(true)}>
          Buy Tickets
        </button>
      )}
    </div>
  );
}
```

## 🔐 Payment Flow

### Stripe Payment Flow

1. **User selects seats** → Chooses "Stripe" or "Apple Pay"
2. **Create transaction** → Backend creates Stripe Payment Intent
3. **Return client_secret** → Frontend receives payment intent secret
4. **User enters card** → Stripe Elements handles card input securely
5. **Confirm payment** → Payment processed by Stripe
6. **Webhook notification** → Backend receives `payment_intent.succeeded`
7. **Update transaction** → Tickets marked as confirmed
8. **Show confirmation** → User sees success page

### Crypto Payment Flow

1. **User selects seats** → Chooses "Ethereum", "USDC", or "USDT"
2. **Create transaction** → Backend generates payment request
3. **Return wallet address** → Frontend receives recipient address + amount
4. **Connect wallet** → User connects MetaMask/WalletConnect
5. **Send transaction** → User approves transaction in wallet
6. **Wait for confirmation** → Transaction confirmed on blockchain
7. **Verify on-chain** → Backend verifies transaction (TODO)
8. **Update tickets** → Tickets marked as confirmed

## 🧪 Testing

### Test Stripe Payments

Use these test card numbers:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **3D Secure**: `4000 0025 0000 3155`

Use any future expiry date and any 3-digit CVC.

### Test Apple Pay

Apple Pay works in:
- Safari on macOS with a configured card
- Safari on iOS with Apple Pay set up
- Use test mode in Stripe Dashboard

### Test Crypto Payments

1. Install MetaMask browser extension
2. Switch to a test network (e.g., Sepolia)
3. Get test ETH from a faucet
4. Test the complete wallet connection flow

## 🔧 API Endpoints

### Create Ticket Purchase
```http
POST /api/tickets/purchase
Content-Type: application/json

{
  "movie_id": "string",
  "showtime_id": "string",
  "theater_id": "string",
  "seats": ["A1", "A2"],
  "user_email": "user@example.com",
  "user_name": "John Doe",
  "user_phone": "+1234567890",
  "payment_method": "stripe",
  "payment_currency": "usd"
}
```

**Response:**
```json
{
  "transaction_id": "uuid",
  "status": "pending_payment",
  "total_amount": 30.00,
  "currency": "USD",
  "confirmation_code": "LB12345678",
  "payment_client_secret": "pi_xxx_secret_yyy",
  "payment_intent_id": "pi_xxx",
  "tickets": [...],
  "expires_at": "2025-10-21T20:30:00",
  "created_at": "2025-10-21T20:15:00"
}
```

### Stripe Webhook
```http
POST /api/tickets/webhook/stripe
Stripe-Signature: [signature]

{
  "type": "payment_intent.succeeded",
  "data": {
    "object": {
      "id": "pi_xxx",
      "metadata": {
        "transaction_id": "uuid"
      }
    }
  }
}
```

### Get Transaction Status
```http
GET /api/tickets/transaction/{transaction_id}
```

## 💰 Pricing Configuration

Pricing is configured per movie in the database:

```python
movie_config = {
    "base_ticket_price": 15.00,  # Base price per ticket
    "format_pricing": {
        "IMAX": 5.00,      # Additional $5 for IMAX
        "4DX": 8.00,       # Additional $8 for 4DX
        "DOLBY": 3.00,     # Additional $3 for Dolby
        "VIP": 10.00       # Additional $10 for VIP
    }
}
```

Total calculation:
```
Total = (base_price + format_premium) × number_of_seats
```

## 🌐 Crypto Wallet Integration

### Supported Wallets
- **MetaMask** (browser extension)
- **WalletConnect** (mobile + desktop)
- **Coinbase Wallet**
- **Any Web3-compatible wallet**

### Supported Tokens
- **ETH** (Native Ethereum)
- **USDC** (Circle USD Coin)
- **USDT** (Tether USD)
- **Custom ERC-20** (configurable)

### Network Support
Currently configured for:
- Ethereum Mainnet
- Polygon/Matic (optional)

To add more networks, update the RPC URLs in `.env`.

## 🔗 Litebeem Integration

Placeholder integration is ready for when Litebeem API becomes available:

```python
# Backend automatically notifies Litebeem on successful purchase
await litebeem_integration.notify_ticket_purchase(
    transaction_id=transaction_id,
    user_email=user_email,
    movie_id=movie_id,
    amount=total_amount,
    currency=currency
)
```

When Litebeem API is ready, implement:
1. Revenue sharing on ticket sales
2. Media clip unlocking for ticket holders
3. Remix rights for purchased content

## 🚀 Deployment Checklist

### Before Going Live:

- [ ] **Stripe**: Switch from test keys to live keys
- [ ] **Webhooks**: Set up production webhook endpoints
- [ ] **SSL**: Ensure HTTPS for all payment pages
- [ ] **Environment**: Update `.env` files with production values
- [ ] **Crypto**: Set actual wallet addresses for receiving payments
- [ ] **Testing**: Complete end-to-end payment testing
- [ ] **Email**: Configure email notifications for confirmations
- [ ] **Legal**: Add terms of service and refund policy
- [ ] **PCI**: Review PCI compliance (handled by Stripe)

### Security Best Practices:

1. **Never commit** `.env` files to git
2. **Always use HTTPS** in production
3. **Verify webhook signatures** (already implemented)
4. **Store sensitive data** in environment variables
5. **Rate limit** payment endpoints (already implemented)
6. **Validate all input** server-side (already implemented)

## 📞 Support

### Stripe Support
- Dashboard: https://dashboard.stripe.com
- Docs: https://stripe.com/docs
- Support: https://support.stripe.com

### Getting Help
- Check transaction logs in Stripe Dashboard
- Review webhook event history
- Check backend logs for payment errors
- Test in Stripe test mode before going live

## 🎉 Next Steps

1. **Get your Stripe keys** and add them to `.env` files
2. **Install dependencies** for backend and frontend
3. **Test the checkout flow** with test cards
4. **Customize the UI** to match your brand
5. **Set up webhooks** for production
6. **Configure crypto wallets** (if using)
7. **Test end-to-end** with real devices
8. **Go live!** 🚀

---

**Built for Litebeem's decentralized media platform**
