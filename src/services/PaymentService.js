import { ethers } from 'ethers'

// FunToken Contract Details
const FUN_TOKEN_ADDRESS = '0x419D0d8BdD9aF5e606Ae2232ed285Aff190E711b'
const FUN_TOKEN_DECIMALS = 8

// ERC20 ABI for reading transfer events
const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function decimals() view returns (uint8)',
  'event Transfer(address indexed from, address indexed to, uint256 value)'
]

// Store wallet addresses - rotate for load balancing and tracking
const STORE_WALLETS = [
  {
    id: 'wallet_1',
    address: '0x742d35Cc6634C0532925a3b844Bc9e7595f5bE21',
    label: 'Primary Wallet',
    active: true
  },
  {
    id: 'wallet_2', 
    address: '0x8ba1f109551bD432803012645Ac136ddd64DBA72',
    label: 'Secondary Wallet',
    active: true
  },
  {
    id: 'wallet_3',
    address: '0xdD2FD4581271e230360230F9337D5c0430Bf44C0',
    label: 'Backup Wallet',
    active: true
  }
]

class PaymentService {
  constructor() {
    this.processedPayments = this.loadProcessedPayments()
    this.pendingOrders = this.loadPendingOrders()
    this.provider = null
  }

  // Initialize provider
  async initProvider() {
    if (typeof window !== 'undefined' && window.ethereum) {
      this.provider = new ethers.BrowserProvider(window.ethereum)
    } else {
      // Fallback to public RPC
      this.provider = new ethers.JsonRpcProvider('https://eth.llamarpc.com')
    }
    return this.provider
  }

  // Get all store wallets
  getStoreWallets() {
    return STORE_WALLETS.filter(w => w.active)
  }

  // Get a wallet for new order (round-robin or random)
  getWalletForOrder() {
    const activeWallets = this.getStoreWallets()
    const randomIndex = Math.floor(Math.random() * activeWallets.length)
    return activeWallets[randomIndex]
  }

  // Generate unique order ID
  generateOrderId() {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2, 8).toUpperCase()
    return `FUN-${timestamp}-${random}`
  }

  // Create a new pending order
  createOrder(cart, totalUSD, totalFUN, customerAddress) {
    const orderId = this.generateOrderId()
    const wallet = this.getWalletForOrder()
    
    const order = {
      orderId,
      cart: [...cart],
      totalUSD,
      totalFUN: parseFloat(totalFUN),
      customerAddress,
      storeWallet: wallet,
      status: 'pending',
      createdAt: Date.now(),
      expiresAt: Date.now() + (30 * 60 * 1000), // 30 minutes expiry
      txHash: null,
      verifiedAt: null
    }

    this.pendingOrders[orderId] = order
    this.savePendingOrders()
    
    return order
  }

  // Check if payment already processed (prevent duplicates)
  isPaymentProcessed(txHash) {
    return this.processedPayments.hasOwnProperty(txHash)
  }

  // Check if order already paid
  isOrderPaid(orderId) {
    const order = this.pendingOrders[orderId]
    return order && order.status === 'completed'
  }

  // Verify a transaction on-chain
  async verifyTransaction(txHash, expectedAmount, expectedRecipient) {
    try {
      if (!this.provider) {
        await this.initProvider()
      }

      // Check for duplicate
      if (this.isPaymentProcessed(txHash)) {
        return {
          valid: false,
          error: 'This transaction has already been used for a payment'
        }
      }

      // Get transaction receipt
      const receipt = await this.provider.getTransactionReceipt(txHash)
      
      if (!receipt) {
        return {
          valid: false,
          error: 'Transaction not found. It may still be pending.'
        }
      }

      if (receipt.status !== 1) {
        return {
          valid: false,
          error: 'Transaction failed on-chain'
        }
      }

      // Parse logs to find Transfer event
      const funContract = new ethers.Contract(FUN_TOKEN_ADDRESS, ERC20_ABI, this.provider)
      const transferEvents = receipt.logs
        .filter(log => log.address.toLowerCase() === FUN_TOKEN_ADDRESS.toLowerCase())
        .map(log => {
          try {
            return funContract.interface.parseLog({ topics: log.topics, data: log.data })
          } catch {
            return null
          }
        })
        .filter(event => event && event.name === 'Transfer')

      if (transferEvents.length === 0) {
        return {
          valid: false,
          error: 'No FUN token transfer found in this transaction'
        }
      }

      // Check if any transfer matches our expected payment
      for (const event of transferEvents) {
        const to = event.args.to.toLowerCase()
        const value = ethers.formatUnits(event.args.value, FUN_TOKEN_DECIMALS)
        const valueNum = parseFloat(value)
        const expectedNum = parseFloat(expectedAmount)

        // Check recipient matches one of our wallets
        const isValidRecipient = STORE_WALLETS.some(
          w => w.address.toLowerCase() === to
        ) || to === expectedRecipient.toLowerCase()

        // Allow 1% tolerance for rounding
        const tolerance = expectedNum * 0.01
        const isValidAmount = valueNum >= (expectedNum - tolerance)

        if (isValidRecipient && isValidAmount) {
          return {
            valid: true,
            actualAmount: valueNum,
            recipient: to,
            sender: event.args.from,
            blockNumber: receipt.blockNumber
          }
        }
      }

      return {
        valid: false,
        error: 'Transaction does not match expected payment (wrong amount or recipient)'
      }

    } catch (error) {
      console.error('Verification error:', error)
      return {
        valid: false,
        error: error.message || 'Failed to verify transaction'
      }
    }
  }

  // Mark payment as processed
  markPaymentProcessed(txHash, orderId, details) {
    this.processedPayments[txHash] = {
      orderId,
      processedAt: Date.now(),
      ...details
    }
    this.saveProcessedPayments()

    // Update order status
    if (this.pendingOrders[orderId]) {
      this.pendingOrders[orderId].status = 'completed'
      this.pendingOrders[orderId].txHash = txHash
      this.pendingOrders[orderId].verifiedAt = Date.now()
      this.savePendingOrders()
    }
  }

  // Complete order after successful payment
  async completeOrder(orderId, txHash) {
    const order = this.pendingOrders[orderId]
    
    if (!order) {
      return { success: false, error: 'Order not found' }
    }

    if (order.status === 'completed') {
      return { success: false, error: 'Order already completed' }
    }

    // Verify the transaction
    const verification = await this.verifyTransaction(
      txHash,
      order.totalFUN,
      order.storeWallet.address
    )

    if (!verification.valid) {
      return { success: false, error: verification.error }
    }

    // Mark as processed
    this.markPaymentProcessed(txHash, orderId, {
      amount: verification.actualAmount,
      recipient: verification.recipient,
      sender: verification.sender
    })

    return {
      success: true,
      order: this.pendingOrders[orderId],
      verification
    }
  }

  // Validate address format
  isValidAddress(address) {
    try {
      return ethers.isAddress(address)
    } catch {
      return false
    }
  }

  // Check if address is one of our store wallets
  isStoreWallet(address) {
    return STORE_WALLETS.some(
      w => w.address.toLowerCase() === address.toLowerCase()
    )
  }

  // Get order by ID
  getOrder(orderId) {
    return this.pendingOrders[orderId] || null
  }

  // Get all pending orders
  getPendingOrders() {
    return Object.values(this.pendingOrders).filter(o => o.status === 'pending')
  }

  // Clean expired orders
  cleanExpiredOrders() {
    const now = Date.now()
    Object.keys(this.pendingOrders).forEach(orderId => {
      const order = this.pendingOrders[orderId]
      if (order.status === 'pending' && order.expiresAt < now) {
        order.status = 'expired'
      }
    })
    this.savePendingOrders()
  }

  // LocalStorage persistence
  loadProcessedPayments() {
    try {
      const data = localStorage.getItem('funstore-processed-payments')
      return data ? JSON.parse(data) : {}
    } catch {
      return {}
    }
  }

  saveProcessedPayments() {
    localStorage.setItem('funstore-processed-payments', JSON.stringify(this.processedPayments))
  }

  loadPendingOrders() {
    try {
      const data = localStorage.getItem('funstore-pending-orders')
      return data ? JSON.parse(data) : {}
    } catch {
      return {}
    }
  }

  savePendingOrders() {
    localStorage.setItem('funstore-pending-orders', JSON.stringify(this.pendingOrders))
  }
}

// Export singleton instance
export const paymentService = new PaymentService()
export { STORE_WALLETS, FUN_TOKEN_ADDRESS, FUN_TOKEN_DECIMALS }
