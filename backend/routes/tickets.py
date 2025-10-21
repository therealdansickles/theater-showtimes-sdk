"""
Transaction and Ticket Purchase API routes
Handles ticket sales, payments, and booking confirmations
Supports Stripe (cards, Apple Pay, Google Pay) and Crypto payments
"""

from fastapi import APIRouter, HTTPException, Depends, Request, Header
from fastapi.responses import JSONResponse
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import uuid

from ..models import (
    TheaterLocation, MovieConfiguration
)
from ..database import (
    insert_document, find_document, find_documents,
    update_document, delete_document
)
from ..security import (
    rate_limit_middleware, validate_string_input, validate_email_format
)
from ..payment_service import (
    payment_service, crypto_service, litebeem_integration
)
from pydantic import BaseModel, Field, validator

router = APIRouter(prefix="/tickets", tags=["tickets"])

# Transaction Models
class TicketPurchaseRequest(BaseModel):
    """Request model for ticket purchase"""
    movie_id: str
    showtime_id: str
    theater_id: str
    seats: List[str] = Field(..., min_items=1, max_items=10)
    user_email: str
    user_name: str
    user_phone: Optional[str] = None
    payment_method: str = "stripe"  # stripe, crypto_eth, crypto_usdc, crypto_usdt, apple_pay
    payment_currency: str = "usd"  # usd, eur, gbp, eth, usdc, usdt
    crypto_wallet_address: Optional[str] = None  # Required for crypto payments
    special_requests: Optional[str] = None

    @validator('seats')
    def validate_seats(cls, v):
        if not v or len(v) == 0:
            raise ValueError('At least one seat must be selected')
        if len(v) > 10:
            raise ValueError('Maximum 10 seats per transaction')
        return v

    @validator('user_email')
    def validate_email(cls, v):
        return validate_email_format(v)

    @validator('payment_method')
    def validate_payment_method(cls, v):
        valid_methods = ['stripe', 'crypto_eth', 'crypto_usdc', 'crypto_usdt', 'apple_pay']
        if v not in valid_methods:
            raise ValueError(f'Invalid payment method. Must be one of: {", ".join(valid_methods)}')
        return v

class TicketPurchaseResponse(BaseModel):
    """Response model for ticket purchase"""
    transaction_id: str
    status: str  # pending, confirmed, failed, cancelled
    total_amount: float
    currency: str = "USD"
    confirmation_code: str
    tickets: List[Dict[str, Any]]
    payment_url: Optional[str] = None  # For redirect to payment processor

    # Stripe Payment Intent details
    payment_client_secret: Optional[str] = None  # For Stripe Elements
    payment_intent_id: Optional[str] = None

    # Crypto payment details
    crypto_payment_address: Optional[str] = None
    crypto_amount: Optional[str] = None
    crypto_token: Optional[str] = None

    expires_at: datetime
    created_at: datetime

class PaymentStatusUpdate(BaseModel):
    """Webhook payload for payment status updates"""
    transaction_id: str
    status: str  # completed, failed, refunded
    payment_id: str
    amount: float
    currency: str
    timestamp: datetime
    metadata: Optional[Dict[str, Any]] = None

class TicketValidation(BaseModel):
    """Ticket validation response"""
    ticket_id: str
    is_valid: bool
    movie_title: str
    theater_name: str
    showtime: str
    seat: str
    status: str
    scanned_at: Optional[datetime] = None

@router.post("/purchase", response_model=TicketPurchaseResponse)
async def purchase_tickets(
    purchase_request: TicketPurchaseRequest,
    request: Request
):
    """
    Purchase movie tickets - Main ticket booking endpoint

    Supports multiple payment methods:
    - Stripe (credit/debit cards, Apple Pay, Google Pay)
    - Cryptocurrency (ETH, USDC, USDT)

    Returns payment intent details for completing the transaction.
    """
    await rate_limit_middleware(request)

    try:
        # Validate input data
        purchase_request.user_name = validate_string_input(purchase_request.user_name, 100, 1)
        purchase_request.user_email = validate_email_format(purchase_request.user_email)

        # Verify movie exists
        movie = await find_document("movies", {"id": purchase_request.movie_id})
        if not movie:
            raise HTTPException(status_code=404, detail="Movie not found")

        # Generate transaction ID and confirmation code
        transaction_id = str(uuid.uuid4())
        confirmation_code = f"LB{str(uuid.uuid4())[:8].upper()}"

        # Calculate pricing
        base_price = movie.get("base_ticket_price", 15.00)
        seat_count = len(purchase_request.seats)
        total_amount = base_price * seat_count

        # Add format-specific pricing
        format_pricing = movie.get("format_pricing", {})
        if "IMAX" in purchase_request.showtime_id:
            total_amount += format_pricing.get("IMAX", 5.00) * seat_count
        elif "4DX" in purchase_request.showtime_id:
            total_amount += format_pricing.get("4DX", 8.00) * seat_count
        elif "DOLBY" in purchase_request.showtime_id:
            total_amount += format_pricing.get("DOLBY", 3.00) * seat_count
        elif "VIP" in purchase_request.showtime_id:
            total_amount += format_pricing.get("VIP", 10.00) * seat_count

        # Create ticket records
        tickets = []
        for i, seat in enumerate(purchase_request.seats):
            ticket = {
                "id": str(uuid.uuid4()),
                "transaction_id": transaction_id,
                "movie_id": purchase_request.movie_id,
                "movie_title": movie.get("movie_title", "Unknown Movie"),
                "theater_id": purchase_request.theater_id,
                "showtime_id": purchase_request.showtime_id,
                "seat": seat,
                "price": base_price,
                "status": "pending",
                "created_at": datetime.utcnow()
            }
            tickets.append(ticket)

        # Initialize payment details
        payment_client_secret = None
        payment_intent_id = None
        crypto_payment_address = None
        crypto_amount = None
        crypto_token = None
        payment_url = None

        # Handle payment method
        if purchase_request.payment_method in ["stripe", "apple_pay"]:
            # Create Stripe Payment Intent
            payment_result = await payment_service.create_stripe_payment_intent(
                amount=total_amount,
                currency=purchase_request.payment_currency,
                customer_email=purchase_request.user_email,
                metadata={
                    "transaction_id": transaction_id,
                    "movie_id": purchase_request.movie_id,
                    "movie_title": movie.get("movie_title"),
                    "seat_count": str(seat_count)
                }
            )

            payment_client_secret = payment_result["client_secret"]
            payment_intent_id = payment_result["payment_intent_id"]

        elif purchase_request.payment_method.startswith("crypto_"):
            # Handle crypto payments
            token = purchase_request.payment_method.replace("crypto_", "").upper()

            # TODO: Set your actual wallet address for receiving payments
            recipient_address = "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"

            crypto_payment = await crypto_service.create_crypto_payment_request(
                amount=total_amount,
                token=token,
                recipient_address=recipient_address,
                metadata={
                    "transaction_id": transaction_id,
                    "movie_id": purchase_request.movie_id,
                    "user_email": purchase_request.user_email
                }
            )

            crypto_payment_address = crypto_payment["recipient_address"]
            crypto_amount = crypto_payment["amount"]
            crypto_token = crypto_payment["token"]

        # Create transaction record
        transaction = {
            "id": transaction_id,
            "movie_id": purchase_request.movie_id,
            "theater_id": purchase_request.theater_id,
            "showtime_id": purchase_request.showtime_id,
            "user_email": purchase_request.user_email,
            "user_name": purchase_request.user_name,
            "user_phone": purchase_request.user_phone,
            "seats": purchase_request.seats,
            "total_amount": total_amount,
            "currency": purchase_request.payment_currency,
            "payment_method": purchase_request.payment_method,
            "payment_intent_id": payment_intent_id,
            "crypto_wallet_address": purchase_request.crypto_wallet_address,
            "status": "pending_payment",
            "confirmation_code": confirmation_code,
            "tickets": tickets,
            "special_requests": purchase_request.special_requests,
            "expires_at": datetime.utcnow() + timedelta(minutes=15),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }

        # Store transaction
        await insert_document("transactions", transaction)

        # Store individual tickets
        for ticket in tickets:
            await insert_document("tickets", ticket)

        # Notify Litebeem (async, non-blocking)
        try:
            await litebeem_integration.notify_ticket_purchase(
                transaction_id=transaction_id,
                user_email=purchase_request.user_email,
                movie_id=purchase_request.movie_id,
                amount=total_amount,
                currency=purchase_request.payment_currency
            )
        except Exception as litebeem_error:
            # Log but don't fail the transaction
            print(f"Litebeem notification failed: {litebeem_error}")

        return TicketPurchaseResponse(
            transaction_id=transaction_id,
            status="pending_payment",
            total_amount=total_amount,
            currency=purchase_request.payment_currency.upper(),
            confirmation_code=confirmation_code,
            tickets=tickets,
            payment_url=payment_url,
            payment_client_secret=payment_client_secret,
            payment_intent_id=payment_intent_id,
            crypto_payment_address=crypto_payment_address,
            crypto_amount=crypto_amount,
            crypto_token=crypto_token,
            expires_at=transaction["expires_at"],
            created_at=transaction["created_at"]
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transaction failed: {str(e)}")

@router.get("/transaction/{transaction_id}")
async def get_transaction_status(transaction_id: str, request: Request):
    """Get transaction status and details"""
    await rate_limit_middleware(request)
    
    transaction = await find_document("transactions", {"id": transaction_id})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    return {
        "transaction_id": transaction_id,
        "status": transaction["status"],
        "total_amount": transaction["total_amount"],
        "confirmation_code": transaction["confirmation_code"],
        "expires_at": transaction["expires_at"],
        "tickets": transaction["tickets"]
    }

@router.post("/webhook/stripe")
async def stripe_webhook_handler(
    request: Request
):
    """
    Stripe webhook handler for payment events

    Handles events like:
    - payment_intent.succeeded
    - payment_intent.payment_failed
    - charge.refunded
    """
    try:
        # Get raw body and signature
        payload = await request.body()
        signature = request.headers.get("stripe-signature")

        # Verify webhook signature
        event = payment_service.verify_webhook_signature(payload, signature)

        # Handle different event types
        if event["type"] == "payment_intent.succeeded":
            payment_intent = event["data"]["object"]
            transaction_id = payment_intent.get("metadata", {}).get("transaction_id")

            if transaction_id:
                # Update transaction status
                await update_document("transactions",
                    {"id": transaction_id},
                    {
                        "status": "confirmed",
                        "payment_completed_at": datetime.utcnow(),
                        "updated_at": datetime.utcnow()
                    }
                )

                # Update ticket statuses
                await update_document("tickets",
                    {"transaction_id": transaction_id},
                    {"status": "confirmed", "updated_at": datetime.utcnow()}
                )

                # TODO: Send confirmation email
                print(f"Payment succeeded for transaction {transaction_id}")

        elif event["type"] == "payment_intent.payment_failed":
            payment_intent = event["data"]["object"]
            transaction_id = payment_intent.get("metadata", {}).get("transaction_id")

            if transaction_id:
                await update_document("transactions",
                    {"id": transaction_id},
                    {
                        "status": "failed",
                        "updated_at": datetime.utcnow()
                    }
                )

        return {"status": "success"}

    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Webhook error: {str(e)}")


@router.post("/webhook/payment-status")
async def payment_status_webhook(
    status_update: PaymentStatusUpdate,
    request: Request
):
    """
    Generic webhook endpoint for payment processor status updates

    This endpoint receives updates from payment processors like:
    - Internal payment updates
    - Third-party payment gateways
    - Manual payment confirmations
    """

    try:
        # Find and update transaction
        transaction = await find_document("transactions", {"id": status_update.transaction_id})
        if not transaction:
            raise HTTPException(status_code=404, detail="Transaction not found")

        # Update transaction status
        update_data = {
            "status": status_update.status,
            "payment_id": status_update.payment_id,
            "updated_at": datetime.utcnow(),
            "payment_completed_at": status_update.timestamp if status_update.status == "completed" else None
        }

        await update_document("transactions", {"id": status_update.transaction_id}, update_data)

        # Update ticket statuses
        ticket_status = "confirmed" if status_update.status == "completed" else status_update.status
        await update_document("tickets",
                            {"transaction_id": status_update.transaction_id},
                            {"status": ticket_status, "updated_at": datetime.utcnow()})

        # TODO: Send confirmation email/SMS to customer
        if status_update.status == "completed":
            # send_confirmation_email(transaction["user_email"], transaction)
            pass

        return {"message": "Payment status updated successfully"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Webhook processing failed: {str(e)}")

@router.get("/validate/{ticket_id}")
async def validate_ticket(ticket_id: str, request: Request):
    """Validate ticket for entry (QR code scanning)"""
    await rate_limit_middleware(request)
    
    ticket = await find_document("tickets", {"id": ticket_id})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    # Check if ticket is valid for entry
    is_valid = (
        ticket["status"] == "confirmed" and
        ticket.get("scanned_at") is None  # Not already used
    )
    
    if is_valid:
        # Mark ticket as scanned
        await update_document("tickets", 
                            {"id": ticket_id}, 
                            {"scanned_at": datetime.utcnow(), "status": "used"})
    
    return TicketValidation(
        ticket_id=ticket_id,
        is_valid=is_valid,
        movie_title=ticket.get("movie_title", "Unknown"),
        theater_name=ticket.get("theater_name", "Unknown Theater"),
        showtime=ticket.get("showtime_id", "Unknown Time"),
        seat=ticket.get("seat", "Unknown Seat"),
        status=ticket["status"],
        scanned_at=ticket.get("scanned_at")
    )

@router.get("/user/{user_email}")
async def get_user_tickets(user_email: str, request: Request):
    """Get all tickets for a user"""
    await rate_limit_middleware(request)
    
    # Validate email format
    user_email = validate_email_format(user_email)
    
    # Find user's transactions
    transactions = await find_documents("transactions", {"user_email": user_email})
    
    return {
        "user_email": user_email,
        "transactions": transactions,
        "total_tickets": sum(len(t.get("tickets", [])) for t in transactions)
    }

@router.delete("/transaction/{transaction_id}")
async def cancel_transaction(transaction_id: str, request: Request):
    """Cancel a pending transaction"""
    await rate_limit_middleware(request)
    
    transaction = await find_document("transactions", {"id": transaction_id})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    if transaction["status"] != "pending":
        raise HTTPException(status_code=400, detail="Can only cancel pending transactions")
    
    # Update transaction and tickets to cancelled
    await update_document("transactions", 
                        {"id": transaction_id}, 
                        {"status": "cancelled", "updated_at": datetime.utcnow()})
    
    await update_document("tickets", 
                        {"transaction_id": transaction_id}, 
                        {"status": "cancelled", "updated_at": datetime.utcnow()})
    
    return {"message": "Transaction cancelled successfully"}

# Partner Integration Endpoints (Future)
@router.post("/partners/fandango/sync")
async def sync_with_fandango(request: Request):
    """Sync showtimes and availability with Fandango"""
    # TODO: Implement Fandango API integration
    raise HTTPException(status_code=501, detail="Fandango integration coming soon")

@router.post("/partners/atom/sync") 
async def sync_with_atom(request: Request):
    """Sync showtimes and availability with Atom Tickets"""
    # TODO: Implement Atom Tickets API integration
    raise HTTPException(status_code=501, detail="Atom Tickets integration coming soon")