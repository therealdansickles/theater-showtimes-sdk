# 🚀 Quick Start - Payment Integration

## Your Theater App Now Accepts Payments! 💳🪙

You've successfully integrated a complete payment system. Here's how to get started:

---

## ⚡ 5-Minute Setup

### Step 1: Get Your Stripe Keys (2 minutes)

1. Go to https://dashboard.stripe.com/register (or login)
2. Click **Developers** → **API keys**
3. Copy these two keys:
   - **Publishable key**: `pk_test_...`
   - **Secret key**: `sk_test_...`

### Step 2: Add Keys to Backend (1 minute)

Open `backend/.env` and replace the placeholders:

```bash
STRIPE_SECRET_KEY=sk_test_YOUR_ACTUAL_KEY_HERE
STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_ACTUAL_KEY_HERE
```

### Step 3: Add Publishable Key to Frontend (1 minute)

Open `frontend/.env` and add:

```bash
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_ACTUAL_KEY_HERE
```

### Step 4: Install Dependencies (1 minute)

```bash
# Backend
cd backend
pip install -r requirements.txt

# Frontend (in a new terminal)
cd frontend
yarn install
```

### Step 5: Start Everything! ✨

```bash
# Terminal 1 - Backend
cd backend
uvicorn main:app --host 0.0.0.0 --port 8001 --reload

# Terminal 2 - Frontend
cd frontend
yarn start
```

---

## 🧪 Test Your First Payment

### Using Stripe Test Cards

1. **Open your app** at http://localhost:3000
2. **Select seats** and proceed to checkout
3. **Enter your info**:
   - Name: Test User
   - Email: test@example.com
4. **Choose "Stripe"** as payment method
5. **Use test card**: `4242 4242 4242 4242`
   - Expiry: Any future date (e.g., 12/25)
   - CVC: Any 3 digits (e.g., 123)
6. **Click "Pay"** and watch it work! 🎉

---

## 💰 What You Can Accept Now

✅ **Credit/Debit Cards** (Visa, Mastercard, Amex)
✅ **Apple Pay** (on Safari with configured Apple Pay)
✅ **Google Pay** (on Chrome, automatic)
✅ **Ethereum (ETH)** via MetaMask
✅ **USDC** (USD Coin stablecoin)
✅ **USDT** (Tether stablecoin)

---

## 🔧 Files You Can Customize

### Payment UI
- `frontend/src/components/Checkout.js` - Main checkout page
- `frontend/src/components/StripeCheckout.js` - Card payment form
- `frontend/src/components/CryptoCheckout.js` - Crypto wallet interface

### Pricing
- Update in your movie configuration:
```javascript
{
  base_ticket_price: 15.00,
  format_pricing: {
    "IMAX": 5.00,
    "4DX": 8.00,
    "VIP": 10.00
  }
}
```

---

## 📱 Test Apple Pay

Apple Pay works on:
- ✅ Safari on macOS (with Apple Pay set up)
- ✅ Safari on iOS (with card in Wallet)

To test:
1. Set up a test card in Apple Pay on your Mac/iPhone
2. Visit your app in Safari
3. Select "Apple Pay" payment method
4. Complete with Touch ID/Face ID

---

## 🦊 Test Crypto Payments

1. **Install MetaMask**: https://metamask.io
2. **Create a test wallet**
3. **Switch to Sepolia test network**
4. **Get test ETH** from https://sepoliafaucet.com
5. **In your app**:
   - Choose "Ethereum" payment
   - Click "Connect Wallet"
   - Select MetaMask
   - Approve the transaction
   - Wait for confirmation

---

## 🎯 Next Steps

### For Development
- [ ] Customize the checkout UI colors
- [ ] Test all payment methods
- [ ] Add your logo and branding
- [ ] Test on mobile devices

### Before Going Live
- [ ] Get live Stripe keys (not test keys)
- [ ] Set up Stripe webhooks (see full guide)
- [ ] Enable HTTPS
- [ ] Test real card payments
- [ ] Configure email confirmations
- [ ] Add terms of service

---

## 📚 Full Documentation

For detailed information, see:

1. **`PAYMENT_INTEGRATION_GUIDE.md`** - Complete setup guide
2. **`PAYMENT_IMPLEMENTATION_SUMMARY.md`** - What was built

---

## ❓ Common Issues

### "Stripe is not defined"
→ Make sure you added `REACT_APP_STRIPE_PUBLISHABLE_KEY` to `frontend/.env`

### "Invalid API key"
→ Check that you copied the correct keys from Stripe Dashboard

### "MetaMask not detected"
→ Install MetaMask browser extension: https://metamask.io

### Payment not confirming
→ Check backend terminal for errors
→ Verify MongoDB is running

---

## 🎉 You're Ready!

Your theater app can now:
- ✅ Accept payments from 150+ countries
- ✅ Process multiple currencies
- ✅ Handle cryptocurrency
- ✅ Support mobile wallets
- ✅ Integrate with Litebeem (when ready)

**Happy selling tickets!** 🎬🎟️

---

**Need Help?**
- Stripe Support: https://support.stripe.com
- Check backend logs for payment errors
- Review `PAYMENT_INTEGRATION_GUIDE.md` for troubleshooting
