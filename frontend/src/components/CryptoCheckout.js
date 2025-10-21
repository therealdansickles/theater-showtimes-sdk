import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const CryptoCheckout = ({
  paymentData,
  transactionData,
  movieConfig,
  onComplete,
  onCancel
}) => {
  const [walletAddress, setWalletAddress] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [txHash, setTxHash] = useState(null);
  const [walletProvider, setWalletProvider] = useState(null);

  const accentColor = movieConfig?.accent_color || '#ef4444';
  const textColor = movieConfig?.text_color || '#ffffff';

  // Check if wallet is already connected
  useEffect(() => {
    checkWalletConnection();
  }, []);

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          const provider = new ethers.BrowserProvider(window.ethereum);
          setWalletProvider(provider);
        }
      } catch (err) {
        console.error('Error checking wallet connection:', err);
      }
    }
  };

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      setError('Please install MetaMask or another Web3 wallet to continue');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      setWalletAddress(accounts[0]);
      const provider = new ethers.BrowserProvider(window.ethereum);
      setWalletProvider(provider);

      setIsConnecting(false);
    } catch (err) {
      setError(err.message || 'Failed to connect wallet');
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    setWalletProvider(null);
  };

  const sendPayment = async () => {
    if (!walletAddress || !walletProvider) {
      setError('Please connect your wallet first');
      return;
    }

    setIsSending(true);
    setError(null);

    try {
      const signer = await walletProvider.getSigner();

      // Determine transaction parameters based on token type
      let transaction;

      if (paymentData.token === 'ETH') {
        // Native ETH transfer
        transaction = {
          to: paymentData.address,
          value: ethers.parseEther(paymentData.amount)
        };
      } else {
        // ERC-20 token transfer (USDC, USDT, etc.)
        // You'll need to add the ERC-20 contract ABI and address
        const tokenAddress = getTokenAddress(paymentData.token);

        if (!tokenAddress) {
          throw new Error(`Token ${paymentData.token} is not supported`);
        }

        const erc20Abi = [
          'function transfer(address to, uint amount) returns (bool)'
        ];

        const tokenContract = new ethers.Contract(tokenAddress, erc20Abi, signer);

        // Convert amount to token decimals (USDC and USDT use 6 decimals)
        const decimals = paymentData.token === 'USDC' || paymentData.token === 'USDT' ? 6 : 18;
        const amount = ethers.parseUnits(paymentData.amount, decimals);

        const tx = await tokenContract.transfer(paymentData.address, amount);
        const receipt = await tx.wait();

        setTxHash(receipt.hash);
        setSuccess(true);
        setIsSending(false);

        // Call onComplete callback
        if (onComplete) {
          onComplete({
            transactionId: transactionData.transaction_id,
            confirmationCode: transactionData.confirmation_code,
            txHash: receipt.hash,
            token: paymentData.token
          });
        }

        return;
      }

      // Send ETH transaction
      const tx = await signer.sendTransaction(transaction);
      const receipt = await tx.wait();

      setTxHash(receipt.hash);
      setSuccess(true);
      setIsSending(false);

      // Call onComplete callback
      if (onComplete) {
        onComplete({
          transactionId: transactionData.transaction_id,
          confirmationCode: transactionData.confirmation_code,
          txHash: receipt.hash,
          token: paymentData.token
        });
      }

    } catch (err) {
      console.error('Payment error:', err);
      setError(err.message || 'Payment failed. Please try again.');
      setIsSending(false);
    }
  };

  // Helper function to get token contract addresses
  const getTokenAddress = (token) => {
    const addresses = {
      'USDC': '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // Ethereum mainnet
      'USDT': '0xdAC17F958D2ee523a2206206994597C13D831ec7', // Ethereum mainnet
      // Add more tokens as needed
    };
    return addresses[token];
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return (
    <div className="bg-white bg-opacity-5 rounded-xl p-6 border border-white border-opacity-10">
      <h2 className="text-xl font-semibold mb-6" style={{ color: textColor }}>
        Crypto Payment
      </h2>

      {!success ? (
        <>
          {/* Payment Details */}
          <div className="mb-6 p-4 bg-white bg-opacity-5 rounded-lg border border-white border-opacity-10">
            <div className="space-y-3">
              <div className="flex justify-between" style={{ color: textColor }}>
                <span className="opacity-70">Amount</span>
                <span className="font-mono font-semibold">{paymentData.amount} {paymentData.token}</span>
              </div>

              <div className="flex justify-between" style={{ color: textColor }}>
                <span className="opacity-70">Recipient</span>
                <span className="font-mono text-sm">{formatAddress(paymentData.address)}</span>
              </div>

              <div className="flex justify-between" style={{ color: textColor }}>
                <span className="opacity-70">Network</span>
                <span className="font-semibold">Ethereum Mainnet</span>
              </div>
            </div>
          </div>

          {/* Wallet Connection */}
          {!walletAddress ? (
            <div className="mb-6">
              <button
                onClick={connectWallet}
                disabled={isConnecting}
                className="w-full py-4 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 flex items-center justify-center gap-3"
                style={{
                  backgroundColor: accentColor,
                  color: 'white'
                }}
              >
                {isConnecting ? (
                  'Connecting...'
                ) : (
                  <>
                    <span>🦊</span>
                    <span>Connect Wallet</span>
                  </>
                )}
              </button>

              <p className="mt-4 text-sm text-center opacity-70" style={{ color: textColor }}>
                Supports MetaMask, WalletConnect, Coinbase Wallet, and more
              </p>
            </div>
          ) : (
            <div className="mb-6">
              <div className="p-4 bg-green-500 bg-opacity-20 rounded-lg border border-green-500 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm opacity-70" style={{ color: textColor }}>
                      Connected Wallet
                    </div>
                    <div className="font-mono font-semibold" style={{ color: textColor }}>
                      {formatAddress(walletAddress)}
                    </div>
                  </div>
                  <button
                    onClick={disconnectWallet}
                    className="text-sm px-3 py-1 rounded bg-white bg-opacity-10 hover:bg-opacity-20"
                    style={{ color: textColor }}
                  >
                    Disconnect
                  </button>
                </div>
              </div>

              <button
                onClick={sendPayment}
                disabled={isSending}
                className="w-full py-4 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
                style={{
                  backgroundColor: accentColor,
                  color: 'white'
                }}
              >
                {isSending ? 'Sending Payment...' : `Pay ${paymentData.amount} ${paymentData.token}`}
              </button>
            </div>
          )}

          {error && (
            <div className="mb-4 p-4 rounded-lg bg-red-500 bg-opacity-20 border border-red-500 text-red-200">
              {error}
            </div>
          )}

          <div className="flex gap-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSending}
              className="w-full px-6 py-3 rounded-lg font-semibold transition-all border-2 border-white border-opacity-20 hover:border-opacity-40"
              style={{ color: textColor }}
            >
              Cancel
            </button>
          </div>
        </>
      ) : (
        <div className="text-center">
          <div className="mb-6">
            <div className="text-6xl mb-4">✅</div>
            <h3 className="text-2xl font-bold mb-2" style={{ color: textColor }}>
              Payment Successful!
            </h3>
            <p className="opacity-70" style={{ color: textColor }}>
              Your transaction has been confirmed on-chain
            </p>
          </div>

          <div className="mb-6 p-4 bg-white bg-opacity-5 rounded-lg border border-white border-opacity-10">
            <div className="text-sm opacity-70 mb-1" style={{ color: textColor }}>
              Transaction Hash
            </div>
            <div className="font-mono text-sm break-all" style={{ color: textColor }}>
              {txHash}
            </div>
            <a
              href={`https://etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm mt-2 inline-block hover:underline"
              style={{ color: accentColor }}
            >
              View on Etherscan →
            </a>
          </div>

          <div className="p-4 bg-green-500 bg-opacity-20 rounded-lg border border-green-500">
            <div className="text-sm opacity-70 mb-1" style={{ color: textColor }}>
              Confirmation Code
            </div>
            <div className="text-2xl font-bold" style={{ color: textColor }}>
              {transactionData.confirmation_code}
            </div>
          </div>
        </div>
      )}

      {/* Security Notice */}
      <div className="mt-6 pt-6 border-t border-white border-opacity-10">
        <div className="text-sm opacity-70 text-center" style={{ color: textColor }}>
          <p>🔒 Payments are sent directly to the theater's wallet</p>
          <p className="mt-1">Your funds are secured by blockchain technology</p>
        </div>
      </div>
    </div>
  );
};

export default CryptoCheckout;
