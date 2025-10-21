"""
Payment Service - Handles Stripe and Crypto payments
Supports credit cards, Apple Pay, Google Pay, and cryptocurrency wallets
"""

import os
import stripe
from typing import Dict, Any, Optional, List
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# Initialize Stripe
stripe.api_key = os.getenv("STRIPE_SECRET_KEY")

class PaymentService:
    """Main payment service for handling all payment methods"""

    def __init__(self):
        self.stripe_key = os.getenv("STRIPE_SECRET_KEY")
        self.stripe_publishable_key = os.getenv("STRIPE_PUBLISHABLE_KEY")
        self.webhook_secret = os.getenv("STRIPE_WEBHOOK_SECRET")

    async def create_stripe_payment_intent(
        self,
        amount: float,
        currency: str = "usd",
        customer_email: str = None,
        metadata: Dict[str, Any] = None
    ) -> Dict[str, Any]:
        """
        Create a Stripe Payment Intent

        Args:
            amount: Amount in dollars (will be converted to cents)
            currency: Currency code (usd, eur, gbp, etc.)
            customer_email: Customer email for receipt
            metadata: Additional metadata to attach to payment

        Returns:
            Payment intent details including client_secret
        """
        try:
            # Convert dollars to cents for Stripe
            amount_cents = int(amount * 100)

            payment_intent_data = {
                "amount": amount_cents,
                "currency": currency.lower(),
                "automatic_payment_methods": {
                    "enabled": True,  # Enables Apple Pay, Google Pay, cards
                },
            }

            if customer_email:
                payment_intent_data["receipt_email"] = customer_email

            if metadata:
                payment_intent_data["metadata"] = metadata

            payment_intent = stripe.PaymentIntent.create(**payment_intent_data)

            return {
                "client_secret": payment_intent.client_secret,
                "payment_intent_id": payment_intent.id,
                "amount": amount,
                "currency": currency,
                "status": payment_intent.status
            }

        except stripe.error.StripeError as e:
            raise Exception(f"Stripe error: {str(e)}")

    async def create_checkout_session(
        self,
        line_items: List[Dict[str, Any]],
        success_url: str,
        cancel_url: str,
        customer_email: str = None,
        metadata: Dict[str, Any] = None,
        mode: str = "payment"
    ) -> Dict[str, Any]:
        """
        Create a Stripe Checkout Session (alternative to Payment Intent)
        Good for hosted checkout pages

        Args:
            line_items: List of items to purchase
            success_url: URL to redirect on success
            cancel_url: URL to redirect on cancel
            customer_email: Pre-fill customer email
            metadata: Additional metadata
            mode: payment, subscription, or setup

        Returns:
            Checkout session with URL
        """
        try:
            session_data = {
                "line_items": line_items,
                "mode": mode,
                "success_url": success_url,
                "cancel_url": cancel_url,
                "payment_method_types": ["card", "apple_pay", "google_pay"],
            }

            if customer_email:
                session_data["customer_email"] = customer_email

            if metadata:
                session_data["metadata"] = metadata

            session = stripe.checkout.Session.create(**session_data)

            return {
                "session_id": session.id,
                "url": session.url,
                "payment_status": session.payment_status
            }

        except stripe.error.StripeError as e:
            raise Exception(f"Stripe checkout error: {str(e)}")

    async def verify_payment_intent(self, payment_intent_id: str) -> Dict[str, Any]:
        """
        Verify a payment intent status

        Args:
            payment_intent_id: Stripe payment intent ID

        Returns:
            Payment status and details
        """
        try:
            payment_intent = stripe.PaymentIntent.retrieve(payment_intent_id)

            return {
                "id": payment_intent.id,
                "status": payment_intent.status,  # succeeded, processing, requires_payment_method, etc.
                "amount": payment_intent.amount / 100,  # Convert cents to dollars
                "currency": payment_intent.currency,
                "payment_method": payment_intent.payment_method,
                "charges": payment_intent.charges.data if payment_intent.charges else []
            }

        except stripe.error.StripeError as e:
            raise Exception(f"Payment verification error: {str(e)}")

    async def refund_payment(
        self,
        payment_intent_id: str,
        amount: Optional[float] = None,
        reason: str = "requested_by_customer"
    ) -> Dict[str, Any]:
        """
        Refund a payment

        Args:
            payment_intent_id: Payment intent to refund
            amount: Amount to refund (None for full refund)
            reason: Reason for refund

        Returns:
            Refund details
        """
        try:
            refund_data = {
                "payment_intent": payment_intent_id,
                "reason": reason
            }

            if amount:
                refund_data["amount"] = int(amount * 100)  # Convert to cents

            refund = stripe.Refund.create(**refund_data)

            return {
                "refund_id": refund.id,
                "status": refund.status,
                "amount": refund.amount / 100,
                "currency": refund.currency
            }

        except stripe.error.StripeError as e:
            raise Exception(f"Refund error: {str(e)}")

    def verify_webhook_signature(self, payload: bytes, signature: str) -> Dict[str, Any]:
        """
        Verify Stripe webhook signature

        Args:
            payload: Raw request body
            signature: Stripe-Signature header

        Returns:
            Webhook event data
        """
        try:
            event = stripe.Webhook.construct_event(
                payload, signature, self.webhook_secret
            )
            return event
        except ValueError as e:
            raise Exception(f"Invalid payload: {str(e)}")
        except stripe.error.SignatureVerificationError as e:
            raise Exception(f"Invalid signature: {str(e)}")


class CryptoPaymentService:
    """
    Cryptocurrency payment service
    Supports Ethereum, USDC, USDT, and other ERC-20 tokens
    """

    def __init__(self):
        self.enabled = os.getenv("ENABLE_CRYPTO_PAYMENTS", "true").lower() == "true"
        self.eth_rpc_url = os.getenv("ETHEREUM_RPC_URL")
        self.polygon_rpc_url = os.getenv("POLYGON_RPC_URL")
        self.accepted_tokens = os.getenv("ACCEPTED_TOKENS", "ETH,USDC,USDT").split(",")

        # Token contract addresses (mainnet)
        self.token_addresses = {
            "USDC": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",  # Ethereum USDC
            "USDT": "0xdAC17F958D2ee523a2206206994597C13D831ec7",  # Ethereum USDT
            "MATIC": "0x7D1AfA7B718fb893dB30A3aBc0Cfc608AaCfeBB0",  # Polygon MATIC
        }

    async def create_crypto_payment_request(
        self,
        amount: float,
        token: str,
        recipient_address: str,
        metadata: Dict[str, Any] = None
    ) -> Dict[str, Any]:
        """
        Create a cryptocurrency payment request

        Args:
            amount: Amount in token units
            token: Token symbol (ETH, USDC, USDT, etc.)
            recipient_address: Wallet address to receive payment
            metadata: Transaction metadata

        Returns:
            Payment request details
        """
        if not self.enabled:
            raise Exception("Crypto payments are not enabled")

        if token.upper() not in self.accepted_tokens:
            raise Exception(f"Token {token} is not accepted. Accepted tokens: {', '.join(self.accepted_tokens)}")

        # Generate unique payment ID
        payment_id = f"crypto_{datetime.utcnow().timestamp()}_{token.lower()}"

        payment_request = {
            "payment_id": payment_id,
            "token": token.upper(),
            "amount": str(amount),
            "recipient_address": recipient_address,
            "status": "pending",
            "created_at": datetime.utcnow().isoformat(),
            "expires_at": (datetime.utcnow().timestamp() + 900),  # 15 minutes
            "metadata": metadata or {}
        }

        # Add contract address for ERC-20 tokens
        if token.upper() in self.token_addresses:
            payment_request["contract_address"] = self.token_addresses[token.upper()]

        return payment_request

    async def verify_crypto_transaction(
        self,
        transaction_hash: str,
        expected_amount: float,
        expected_token: str,
        recipient_address: str
    ) -> Dict[str, Any]:
        """
        Verify a cryptocurrency transaction on-chain

        Args:
            transaction_hash: Transaction hash to verify
            expected_amount: Expected payment amount
            expected_token: Expected token type
            recipient_address: Expected recipient address

        Returns:
            Verification result
        """
        if not self.enabled:
            raise Exception("Crypto payments are not enabled")

        # TODO: Implement actual on-chain verification using web3.py
        # For now, return a placeholder structure

        return {
            "transaction_hash": transaction_hash,
            "verified": False,  # Will be True after on-chain verification
            "status": "pending_verification",
            "message": "On-chain verification will be implemented with web3.py",
            "expected_amount": expected_amount,
            "expected_token": expected_token,
            "recipient_address": recipient_address
        }


class LitebeemIntegration:
    """
    Litebeem platform integration
    Handles revenue sharing and media clip synchronization
    """

    def __init__(self):
        self.api_url = os.getenv("LITEBEEM_API_URL", "https://api.litebeem.com")
        self.api_key = os.getenv("LITEBEEM_API_KEY")
        self.webhook_secret = os.getenv("LITEBEEM_WEBHOOK_SECRET")

    async def notify_ticket_purchase(
        self,
        transaction_id: str,
        user_email: str,
        movie_id: str,
        amount: float,
        currency: str
    ) -> Dict[str, Any]:
        """
        Notify Litebeem of ticket purchase for revenue sharing

        Args:
            transaction_id: Ticket transaction ID
            user_email: Purchaser email
            movie_id: Movie identifier
            amount: Purchase amount
            currency: Currency code

        Returns:
            Litebeem response
        """
        # TODO: Implement actual API call when Litebeem API is ready

        return {
            "success": True,
            "message": "Litebeem integration pending - API documentation not yet available",
            "transaction_id": transaction_id,
            "litebeem_status": "queued"
        }

    async def sync_media_clips(
        self,
        movie_id: str,
        user_id: str
    ) -> Dict[str, Any]:
        """
        Sync available media clips for remixing

        Args:
            movie_id: Movie identifier
            user_id: User identifier

        Returns:
            Available clips
        """
        # TODO: Implement actual API call when Litebeem API is ready

        return {
            "success": True,
            "message": "Litebeem media sync pending - API documentation not yet available",
            "clips": []
        }


# Singleton instances
payment_service = PaymentService()
crypto_service = CryptoPaymentService()
litebeem_integration = LitebeemIntegration()
