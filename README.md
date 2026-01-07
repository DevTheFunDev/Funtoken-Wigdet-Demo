# FUN Store - FunToken Clothing Store

A real e-commerce clothing store with **actual cryptocurrency payments** using FunToken (FUN). Features multiple wallet addresses, QR code payments, on-chain transaction verification, and duplicate payment prevention.

![FunToken](https://img.shields.io/badge/Powered%20by-FunToken-ff2d78)
![React](https://img.shields.io/badge/React-18.3-blue)
![Ethers.js](https://img.shields.io/badge/Ethers.js-6.9-purple)

## ✨ Features

### Payment System
- 🔐 **Real Blockchain Payments** - Actual FUN token transfers on Ethereum mainnet
- 👛 **Multiple Store Wallets** - Choose from multiple receiving addresses
- 📝 **Custom Address Support** - Send to any valid Ethereum address
- 📱 **QR Code Payments** - Scan with any Web3 wallet
- ✅ **On-Chain Verification** - Verifies transactions directly on blockchain
- 🚫 **Duplicate Prevention** - Prevents same transaction being used twice
- 💹 **Live Price Feed** - Real-time FUN/USD from CoinGecko

### Store Features
- 🛍️ **Full E-commerce** - Browse, filter, and purchase clothing
- 💰 **$1 Everything** - Every item costs $1 USD in FUN tokens
- 🛒 **Shopping Cart** - Add, update, remove items
- 🛠️ **Admin Panel** - Full CRUD operations for products
- 🎨 **FunToken Design** - Pink/purple gaming aesthetic

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the App
```bash
npm start
```

This runs:
- **React App**: http://localhost:5173
- **JSON Server API**: http://localhost:3001

## 💳 Payment Flow

### Option 1: Direct MetaMask Payment
1. Connect your MetaMask wallet
2. Select a store wallet or enter custom address
3. Click "Pay X FUN"
4. Confirm transaction in MetaMask
5. Transaction verified automatically on-chain

### Option 2: QR Code / External Wallet
1. Scan QR code with XFUN Wallet or any Web3 wallet
2. Send exact FUN amount shown
3. Copy transaction hash after sending
4. Paste hash and click "Verify Transaction"
5. System verifies payment on blockchain

### Option 3: Manual Payment
1. Copy store wallet address
2. Send FUN from any wallet/exchange
3. Enter transaction hash
4. Click "Verify Transaction"

## 🔒 Payment Verification

The system verifies payments by:

1. **Fetching transaction receipt** from Ethereum
2. **Parsing Transfer events** from FUN token contract
3. **Checking recipient** matches a store wallet
4. **Verifying amount** is correct (±1% tolerance)
5. **Preventing duplicates** by tracking used tx hashes

```javascript
// Verification checks:
✓ Transaction confirmed on-chain
✓ FUN token transfer event found
✓ Recipient is a valid store wallet
✓ Amount matches order total
✓ Transaction not previously used
```

## 📁 Project Structure

```
funtoken-store/
├── src/
│   ├── services/
│   │   └── PaymentService.js   # Payment verification & order management
│   ├── context/
│   │   └── Web3Context.jsx     # Wallet connection & token transfers
│   ├── components/
│   │   └── ...
│   ├── pages/
│   │   ├── Cart.jsx            # Payment UI with all options
│   │   └── ...
│   └── App.jsx
├── db.json                      # Product database
└── package.json
```

## 🔧 Configuration

### Store Wallet Addresses

Edit `src/services/PaymentService.js`:

```javascript
const STORE_WALLETS = [
  {
    id: 'wallet_1',
    address: '0xYOUR_WALLET_ADDRESS_1',
    label: 'Primary Wallet',
    active: true
  },
  {
    id: 'wallet_2', 
    address: '0xYOUR_WALLET_ADDRESS_2',
    label: 'Secondary Wallet',
    active: true
  },
  // Add more wallets as needed
]
```

### FunToken Contract
```javascript
const FUN_TOKEN_ADDRESS = '0x419D0d8BdD9aF5e606Ae2232ed285Aff190E711b'
const FUN_TOKEN_DECIMALS = 8
```

## 🛡️ Security Features

| Feature | Description |
|---------|-------------|
| **Duplicate Prevention** | Each tx hash can only be used once |
| **On-Chain Verification** | Verifies actual blockchain data |
| **Amount Validation** | Ensures correct payment amount |
| **Recipient Validation** | Confirms payment to correct wallet |
| **Order Expiry** | Orders expire after 30 minutes |
| **Address Validation** | Validates all Ethereum addresses |

## 📊 Payment Service API

```javascript
import { paymentService } from './services/PaymentService'

// Create order
const order = paymentService.createOrder(cart, totalUSD, totalFUN, customerAddress)

// Verify transaction
const result = await paymentService.verifyTransaction(txHash, amount, recipient)
// Returns: { valid: true/false, actualAmount, recipient, sender, error? }

// Complete order
const completion = await paymentService.completeOrder(orderId, txHash)

// Check for duplicate
const isDupe = paymentService.isPaymentProcessed(txHash)

// Get store wallets
const wallets = paymentService.getStoreWallets()
```

## 🔗 Resources

- [FunToken Official](https://funtoken.io)
- [FUN on CoinMarketCap](https://coinmarketcap.com/currencies/funtoken/)
- [FUN on Etherscan](https://etherscan.io/token/0x419d0d8bdd9af5e606ae2232ed285aff190e711b)
- [MetaMask Download](https://metamask.io/download/)
- [XFUN Wallet](https://play.google.com/store/apps/details?id=io.funtoken.xfunwallet)

## ⚠️ Important Notes

1. **Mainnet Only** - Payments only work on Ethereum mainnet
2. **Gas Fees** - Users need ETH for transaction fees
3. **Real Tokens** - Uses actual FUN tokens, not testnet
4. **Price Volatility** - FUN price updates every 60 seconds

## 📄 License

MIT License

---

Made with 💖 and FunToken | Real Crypto Payments
