import { useState, useEffect, useCallback } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { useWeb3 } from '../context/Web3Context'

/**
 * FunToken Payment Widget Component
 * 
 * Props:
 * - amount: USD amount to charge
 * - wallets: Array of wallet addresses
 * - orderId: Custom order ID (optional)
 * - orderExpiry: Minutes until expiry (default: 30)
 * - showBranding: Show powered by FunToken (default: true)
 * - onSuccess: Callback on successful payment (txHash, orderId)
 * - onError: Callback on error
 * - onInit: Callback when widget initializes
 */

const FUN_TOKEN_ADDRESS = '0x419D0d8BdD9aF5e606Ae2232ed285Aff190E711b'
const FUN_TOKEN_DECIMALS = 8

function FunTokenWidget({ 
  amount = 1.00,
  wallets = [],
  orderId: customOrderId = null,
  orderExpiry = 30,
  showBranding = true,
  onSuccess = () => {},
  onError = () => {},
  onInit = () => {}
}) {
  const {
    account,
    funBalance,
    connectWallet,
    sendFunTokens,
    isConnecting,
    chainId
  } = useWeb3()

  const [funPrice, setFunPrice] = useState(0.00188)
  const [funAmount, setFunAmount] = useState('0')
  const [walletAddress, setWalletAddress] = useState('')
  const [orderId, setOrderId] = useState('')
  const [timeLeft, setTimeLeft] = useState('')
  const [expiresAt, setExpiresAt] = useState(null)

  const [status, setStatus] = useState('idle') // idle, processing, success, error
  const [txHash, setTxHash] = useState(null)
  const [error, setError] = useState(null)
  const [manualTxHash, setManualTxHash] = useState('')
  const [copied, setCopied] = useState(false)

  // Generate order ID
  const generateOrderId = () => {
    const ts = Date.now().toString(36)
    const rand = Math.random().toString(36).substring(2, 8)
    return `FUN-${ts}-${rand}`.toUpperCase()
  }

  // Assign random wallet
  const assignWallet = useCallback(() => {
    if (wallets.length === 0) return ''
    const index = Math.floor(Math.random() * wallets.length)
    return wallets[index]
  }, [wallets])

  // Fetch FUN price
  const fetchPrice = async () => {
    try {
      const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=funfair&vs_currencies=usd')
      const data = await res.json()
      if (data.funfair?.usd) {
        setFunPrice(data.funfair.usd)
      }
    } catch (e) {
      console.warn('Could not fetch price')
    }
  }

  // Initialize widget
  useEffect(() => {
    fetchPrice()
    const wallet = assignWallet()
    const oid = customOrderId || generateOrderId()
    const expiry = Date.now() + (orderExpiry * 60 * 1000)

    setWalletAddress(wallet)
    setOrderId(oid)
    setExpiresAt(expiry)

    onInit({ orderId: oid, walletAddress: wallet, amount })
  }, [])

  // Calculate FUN amount when price changes
  useEffect(() => {
    if (funPrice > 0) {
      setFunAmount((amount / funPrice).toFixed(2))
    }
  }, [amount, funPrice])

  // Countdown timer
  useEffect(() => {
    if (!expiresAt) return

    const interval = setInterval(() => {
      const remaining = expiresAt - Date.now()
      if (remaining <= 0) {
        // Reset order
        const wallet = assignWallet()
        const oid = generateOrderId()
        const expiry = Date.now() + (orderExpiry * 60 * 1000)
        setWalletAddress(wallet)
        setOrderId(oid)
        setExpiresAt(expiry)
        setTimeLeft(`${orderExpiry}:00`)
      } else {
        const min = Math.floor(remaining / 60000)
        const sec = Math.floor((remaining % 60000) / 1000)
        setTimeLeft(`${min}:${sec.toString().padStart(2, '0')}`)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [expiresAt, orderExpiry, assignWallet])

  // Check for processed payments
  const isPaymentProcessed = (hash) => {
    try {
      const payments = JSON.parse(localStorage.getItem('ftw-payments') || '{}')
      return payments.hasOwnProperty(hash)
    } catch {
      return false
    }
  }

  // Save processed payment
  const savePayment = (hash) => {
    try {
      const payments = JSON.parse(localStorage.getItem('ftw-payments') || '{}')
      payments[hash] = { orderId, amount: funAmount, timestamp: Date.now() }
      localStorage.setItem('ftw-payments', JSON.stringify(payments))
    } catch (e) {}
  }

  // Handle direct payment
  const handlePayment = async () => {
    if (!account) {
      await connectWallet()
      return
    }

    const balance = parseFloat(funBalance)
    const required = parseFloat(funAmount)

    if (balance < required) {
      setError(`Insufficient balance. You have ${balance.toFixed(2)} FUN but need ${required.toFixed(2)} FUN`)
      return
    }

    if (chainId !== 1) {
      setError('Please switch to Ethereum Mainnet')
      return
    }

    setStatus('processing')
    setError(null)

    try {
      const result = await sendFunTokens(required, walletAddress)

      if (result.success) {
        if (isPaymentProcessed(result.hash)) {
          setError('Transaction already used')
          setStatus('idle')
          return
        }

        savePayment(result.hash)
        setTxHash(result.hash)
        setStatus('success')
        onSuccess(result.hash, orderId)
      }
    } catch (e) {
      setError(e.message || 'Payment failed')
      setStatus('idle')
      onError(e)
    }
  }

  // Verify manual transaction ON-CHAIN
  const handleVerify = async () => {
    const hash = manualTxHash.trim()

    if (!hash || !hash.startsWith('0x') || hash.length !== 66) {
      setError('Invalid transaction hash')
      return
    }

    if (isPaymentProcessed(hash)) {
      setError('Transaction already used')
      return
    }

    setStatus('processing')
    setError(null)

    try {
      // Use public RPC to verify (no wallet needed)
      const rpcUrl = 'https://eth.llamarpc.com'
      
      // 1. Get transaction receipt
      const receiptResponse = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_getTransactionReceipt',
          params: [hash],
          id: 1
        })
      })
      const receiptData = await receiptResponse.json()
      const receipt = receiptData.result

      if (!receipt) {
        setError('Transaction not found. It may still be pending.')
        setStatus('idle')
        return
      }

      if (receipt.status !== '0x1') {
        setError('Transaction failed on-chain')
        setStatus('idle')
        return
      }

      // 2. Check if it's a FUN token transfer
      // FUN token Transfer event signature: Transfer(address,address,uint256)
      const transferEventSig = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'
      
      const funTransferLog = receipt.logs.find(log => 
        log.address.toLowerCase() === FUN_TOKEN_ADDRESS.toLowerCase() &&
        log.topics[0] === transferEventSig
      )

      if (!funTransferLog) {
        setError('No FUN token transfer found in this transaction')
        setStatus('idle')
        return
      }

      // 3. Decode the transfer: topics[1]=from, topics[2]=to, data=amount
      const toAddress = '0x' + funTransferLog.topics[2].slice(26).toLowerCase()
      const amountHex = funTransferLog.data
      const amountRaw = BigInt(amountHex)
      const amountFUN = Number(amountRaw) / Math.pow(10, FUN_TOKEN_DECIMALS)

      // 4. Verify recipient is one of our wallets
      const isValidRecipient = wallets.some(w => w.toLowerCase() === toAddress) ||
                               toAddress === walletAddress.toLowerCase()

      if (!isValidRecipient) {
        setError('Payment was sent to wrong address')
        setStatus('idle')
        return
      }

      // 5. Verify amount (allow 1% tolerance for rounding)
      const requiredAmount = parseFloat(funAmount)
      const tolerance = requiredAmount * 0.01
      
      if (amountFUN < (requiredAmount - tolerance)) {
        setError(`Insufficient amount. Sent: ${amountFUN.toFixed(2)} FUN, Required: ${requiredAmount.toFixed(2)} FUN`)
        setStatus('idle')
        return
      }

      // 6. All checks passed - save and confirm
      savePayment(hash)
      setTxHash(hash)
      setStatus('success')
      onSuccess(hash, orderId)

    } catch (e) {
      console.error('Verification error:', e)
      setError('Failed to verify transaction. Please try again.')
      setStatus('idle')
    }
  }

  // Copy address
  const copyAddress = () => {
    navigator.clipboard.writeText(walletAddress)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Reset widget
  const reset = () => {
    const wallet = assignWallet()
    const oid = generateOrderId()
    const expiry = Date.now() + (orderExpiry * 60 * 1000)

    setWalletAddress(wallet)
    setOrderId(oid)
    setExpiresAt(expiry)
    setStatus('idle')
    setTxHash(null)
    setError(null)
    setManualTxHash('')
  }

  const balance = parseFloat(funBalance || '0')
  const required = parseFloat(funAmount || '0')
  const hasSufficientBalance = balance >= required

  // Success state
  if (status === 'success') {
    return (
      <div className="ftw-widget">
        <div className="ftw-success">
          <div className="ftw-success-icon">🎉</div>
          <div className="ftw-success-title">Payment Successful!</div>
          <div className="ftw-success-order">Order: {orderId}</div>
          {txHash && (
            <a 
              href={`https://etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ftw-tx-link"
            >
              {txHash.slice(0, 20)}...{txHash.slice(-8)}
            </a>
          )}
          <button className="ftw-btn ftw-btn-primary" onClick={reset}>
            New Payment
          </button>
        </div>
        {showBranding && (
          <div className="ftw-branding">
            Powered by <a href="https://funtoken.io" target="_blank" rel="noopener noreferrer">FunToken</a>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="ftw-widget">
      {/* Header */}
      <div className="ftw-header">
        <div className="ftw-logo">
          <div className="ftw-logo-icon">FUN</div>
          <span>Pay with FunToken</span>
        </div>
        <div className="ftw-order-info">
          <div className="ftw-order-id">{orderId}</div>
          <div className="ftw-timer">{timeLeft}</div>
        </div>
      </div>

      {/* Amount */}
      <div className="ftw-amount-box">
        <div className="ftw-amount-label">Amount Due</div>
        <div className="ftw-amount-value">{funAmount} FUN</div>
        <div className="ftw-amount-usd">≈ ${amount.toFixed(2)} USD</div>
      </div>

      {/* QR Code */}
      <div className="ftw-qr-section">
        <div className="ftw-qr-label">📱 Scan with your wallet</div>
        <div className="ftw-qr-code">
          <QRCodeSVG 
            value={`ethereum:${walletAddress}`}
            size={150}
            level="M"
            includeMargin={true}
          />
        </div>
        <div className="ftw-address-box">
          <div className="ftw-address-label">Send to:</div>
          <div className="ftw-address">{walletAddress}</div>
        </div>
        <button className="ftw-btn ftw-btn-secondary" onClick={copyAddress}>
          {copied ? '✓ Copied!' : '📋 Copy Address'}
        </button>
      </div>

      {/* Error */}
      {error && <div className="ftw-error">❌ {error}</div>}

      {/* Wallet Connection / Payment */}
      {account ? (
        <>
          <div className="ftw-balance">
            <span className="ftw-balance-label">Your Balance:</span>
            <span className={`ftw-balance-value ${hasSufficientBalance ? 'sufficient' : 'insufficient'}`}>
              {balance.toFixed(2)} FUN
            </span>
          </div>
          {chainId !== 1 && (
            <div className="ftw-warning">⚠️ Switch to Ethereum Mainnet</div>
          )}
          <button 
            className="ftw-btn ftw-btn-success"
            onClick={handlePayment}
            disabled={status === 'processing' || !hasSufficientBalance || chainId !== 1}
          >
            {status === 'processing' ? (
              <>
                <span className="ftw-spinner"></span>
                Processing...
              </>
            ) : (
              `⚡ Pay ${funAmount} FUN`
            )}
          </button>
        </>
      ) : (
        <button 
          className="ftw-btn ftw-btn-primary"
          onClick={connectWallet}
          disabled={isConnecting}
        >
          {isConnecting ? (
            <>
              <span className="ftw-spinner"></span>
              Connecting...
            </>
          ) : (
            '🦊 Connect Wallet'
          )}
        </button>
      )}

      {/* Manual Verification */}
      <div className="ftw-divider">
        <span>or verify existing payment</span>
      </div>
      <input
        type="text"
        className="ftw-input"
        placeholder="Paste transaction hash (0x...)"
        value={manualTxHash}
        onChange={(e) => setManualTxHash(e.target.value)}
      />
      <button 
        className="ftw-btn ftw-btn-secondary"
        onClick={handleVerify}
        disabled={!manualTxHash}
      >
        🔍 Verify Payment
      </button>

      {/* Rate */}
      <div className="ftw-rate">1 FUN = ${funPrice.toFixed(6)} USD</div>

      {/* Branding */}
      {showBranding && (
        <div className="ftw-branding">
          Powered by <a href="https://funtoken.io" target="_blank" rel="noopener noreferrer">FunToken</a>
        </div>
      )}
    </div>
  )
}

export default FunTokenWidget
