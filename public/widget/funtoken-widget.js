/**
 * FunToken Payment Widget v1.0
 * A drop-in payment widget for accepting FunToken (FUN) payments
 * 
 * Usage:
 *   <div id="funtoken-payment"></div>
 *   <script src="funtoken-widget.js"></script>
 *   <script>
 *     FunTokenWidget.init({
 *       containerId: 'funtoken-payment',
 *       amount: 1.00,  // USD amount
 *       wallets: ['0x...', '0x...'],  // Your wallet addresses
 *       onSuccess: (txHash, orderId) => console.log('Paid!', txHash),
 *       onError: (error) => console.error('Error:', error)
 *     });
 *   </script>
 */

(function(window, document) {
  'use strict';

  // FunToken Contract
  const FUN_TOKEN_ADDRESS = '0x419D0d8BdD9aF5e606Ae2232ed285Aff190E711b';
  const FUN_TOKEN_DECIMALS = 8;

  // ERC20 ABI (minimal)
  const ERC20_ABI = [
    'function balanceOf(address) view returns (uint256)',
    'function transfer(address to, uint256 amount) returns (bool)'
  ];

  // Widget Class
  class FunTokenPaymentWidget {
    constructor(options) {
      this.options = {
        containerId: 'funtoken-payment',
        amount: 1.00,
        wallets: [],
        orderId: null,
        orderExpiry: 30, // minutes
        theme: 'dark',
        showBranding: true,
        onSuccess: () => {},
        onError: () => {},
        onInit: () => {},
        ...options
      };

      this.state = {
        funPrice: 0.00188,
        funAmount: 0,
        walletAddress: null,
        orderId: null,
        account: null,
        balance: '0',
        chainId: null,
        txHash: null,
        status: 'idle', // idle, connecting, ready, processing, success, error
        error: null,
        timeLeft: null
      };

      this.processedPayments = this.loadProcessedPayments();
      this.container = null;
      this.expiryInterval = null;
    }

    // Initialize widget
    async init() {
      this.container = document.getElementById(this.options.containerId);
      if (!this.container) {
        console.error('FunToken Widget: Container not found');
        return;
      }

      // Inject styles
      this.injectStyles();

      // Assign wallet
      this.assignWallet();

      // Generate order ID
      this.state.orderId = this.options.orderId || this.generateOrderId();

      // Fetch FUN price
      await this.fetchPrice();

      // Calculate FUN amount
      this.state.funAmount = (this.options.amount / this.state.funPrice).toFixed(2);

      // Set expiry
      this.state.expiresAt = Date.now() + (this.options.orderExpiry * 60 * 1000);
      this.startExpiryTimer();

      // Render
      this.render();

      // Check for existing wallet connection
      this.checkExistingConnection();

      this.options.onInit(this.state);
    }

    // Assign wallet (round-robin)
    assignWallet() {
      if (this.options.wallets.length === 0) {
        console.error('FunToken Widget: No wallet addresses provided');
        return;
      }
      const index = Math.floor(Math.random() * this.options.wallets.length);
      this.state.walletAddress = this.options.wallets[index];
    }

    // Generate order ID
    generateOrderId() {
      const ts = Date.now().toString(36);
      const rand = Math.random().toString(36).substring(2, 8);
      return `FUN-${ts}-${rand}`.toUpperCase();
    }

    // Fetch FUN price from CoinGecko
    async fetchPrice() {
      try {
        const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=funfair&vs_currencies=usd');
        const data = await res.json();
        if (data.funfair?.usd) {
          this.state.funPrice = data.funfair.usd;
        }
      } catch (e) {
        console.warn('FunToken Widget: Could not fetch price, using default');
      }
    }

    // Start expiry countdown
    startExpiryTimer() {
      this.expiryInterval = setInterval(() => {
        const remaining = this.state.expiresAt - Date.now();
        if (remaining <= 0) {
          clearInterval(this.expiryInterval);
          this.state.timeLeft = 'Expired';
          this.assignWallet();
          this.state.orderId = this.generateOrderId();
          this.state.expiresAt = Date.now() + (this.options.orderExpiry * 60 * 1000);
          this.render();
        } else {
          const min = Math.floor(remaining / 60000);
          const sec = Math.floor((remaining % 60000) / 1000);
          this.state.timeLeft = `${min}:${sec.toString().padStart(2, '0')}`;
          this.updateTimer();
        }
      }, 1000);
    }

    // Update timer display
    updateTimer() {
      const timerEl = this.container.querySelector('.ftw-timer');
      if (timerEl) {
        timerEl.textContent = this.state.timeLeft;
      }
    }

    // Check existing MetaMask connection
    async checkExistingConnection() {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            await this.connectWallet(false);
          }
        } catch (e) {}
      }
    }

    // Connect wallet
    async connectWallet(requestAccounts = true) {
      if (typeof window.ethereum === 'undefined') {
        window.open('https://metamask.io/download/', '_blank');
        return;
      }

      this.state.status = 'connecting';
      this.render();

      try {
        const accounts = requestAccounts 
          ? await window.ethereum.request({ method: 'eth_requestAccounts' })
          : await window.ethereum.request({ method: 'eth_accounts' });

        if (accounts.length === 0) throw new Error('No accounts');

        this.state.account = accounts[0];
        this.state.chainId = parseInt(await window.ethereum.request({ method: 'eth_chainId' }), 16);

        // Get FUN balance
        await this.updateBalance();

        this.state.status = 'ready';
        this.render();

        // Listen for account changes
        window.ethereum.on('accountsChanged', (accs) => {
          if (accs.length === 0) {
            this.disconnect();
          } else {
            this.state.account = accs[0];
            this.updateBalance();
            this.render();
          }
        });

        window.ethereum.on('chainChanged', () => window.location.reload());

      } catch (e) {
        this.state.status = 'idle';
        this.state.error = e.message;
        this.render();
      }
    }

    // Disconnect
    disconnect() {
      this.state.account = null;
      this.state.balance = '0';
      this.state.status = 'idle';
      this.render();
    }

    // Update FUN balance
    async updateBalance() {
      if (!this.state.account || typeof window.ethers === 'undefined') return;

      try {
        const provider = new window.ethers.BrowserProvider(window.ethereum);
        const contract = new window.ethers.Contract(FUN_TOKEN_ADDRESS, ERC20_ABI, provider);
        const balance = await contract.balanceOf(this.state.account);
        this.state.balance = window.ethers.formatUnits(balance, FUN_TOKEN_DECIMALS);
      } catch (e) {
        console.warn('Could not fetch balance');
      }
    }

    // Send payment
    async sendPayment() {
      if (!this.state.account) {
        await this.connectWallet();
        return;
      }

      if (this.state.chainId !== 1) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x1' }]
          });
        } catch (e) {
          this.state.error = 'Please switch to Ethereum Mainnet';
          this.render();
          return;
        }
      }

      this.state.status = 'processing';
      this.state.error = null;
      this.render();

      try {
        const provider = new window.ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const contract = new window.ethers.Contract(FUN_TOKEN_ADDRESS, ERC20_ABI, signer);

        const amount = window.ethers.parseUnits(this.state.funAmount.toString(), FUN_TOKEN_DECIMALS);
        const tx = await contract.transfer(this.state.walletAddress, amount);
        const receipt = await tx.wait();

        // Check duplicate
        if (this.isPaymentProcessed(receipt.hash)) {
          throw new Error('Transaction already used');
        }

        // Save payment
        this.savePayment(receipt.hash);

        this.state.txHash = receipt.hash;
        this.state.status = 'success';
        this.render();

        this.options.onSuccess(receipt.hash, this.state.orderId);

      } catch (e) {
        this.state.status = 'ready';
        this.state.error = e.message || 'Payment failed';
        this.render();
        this.options.onError(e);
      }
    }

    // Verify manual transaction ON-CHAIN
    async verifyTransaction(txHash) {
      if (!txHash || !txHash.startsWith('0x') || txHash.length !== 66) {
        this.state.error = 'Invalid transaction hash';
        this.render();
        return;
      }

      if (this.isPaymentProcessed(txHash)) {
        this.state.error = 'Transaction already used';
        this.render();
        return;
      }

      this.state.status = 'processing';
      this.state.error = null;
      this.render();

      try {
        // Use public RPC to verify
        const rpcUrl = 'https://eth.llamarpc.com';
        
        // 1. Get transaction receipt
        const receiptResponse = await fetch(rpcUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'eth_getTransactionReceipt',
            params: [txHash],
            id: 1
          })
        });
        const receiptData = await receiptResponse.json();
        const receipt = receiptData.result;

        if (!receipt) {
          this.state.error = 'Transaction not found. It may still be pending.';
          this.state.status = 'idle';
          this.render();
          return;
        }

        if (receipt.status !== '0x1') {
          this.state.error = 'Transaction failed on-chain';
          this.state.status = 'idle';
          this.render();
          return;
        }

        // 2. Check for FUN token Transfer event
        const transferEventSig = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
        
        const funTransferLog = receipt.logs.find(log => 
          log.address.toLowerCase() === FUN_TOKEN_ADDRESS.toLowerCase() &&
          log.topics[0] === transferEventSig
        );

        if (!funTransferLog) {
          this.state.error = 'No FUN token transfer found in this transaction';
          this.state.status = 'idle';
          this.render();
          return;
        }

        // 3. Decode transfer: topics[2]=to, data=amount
        const toAddress = '0x' + funTransferLog.topics[2].slice(26).toLowerCase();
        const amountHex = funTransferLog.data;
        const amountRaw = BigInt(amountHex);
        const amountFUN = Number(amountRaw) / Math.pow(10, FUN_TOKEN_DECIMALS);

        // 4. Verify recipient
        const isValidRecipient = this.options.wallets.some(w => w.toLowerCase() === toAddress) ||
                                 toAddress === this.state.walletAddress.toLowerCase();

        if (!isValidRecipient) {
          this.state.error = 'Payment was sent to wrong address';
          this.state.status = 'idle';
          this.render();
          return;
        }

        // 5. Verify amount (1% tolerance)
        const requiredAmount = parseFloat(this.state.funAmount);
        const tolerance = requiredAmount * 0.01;
        
        if (amountFUN < (requiredAmount - tolerance)) {
          this.state.error = `Insufficient amount. Sent: ${amountFUN.toFixed(2)} FUN, Required: ${requiredAmount.toFixed(2)} FUN`;
          this.state.status = 'idle';
          this.render();
          return;
        }

        // 6. All checks passed!
        this.savePayment(txHash);
        this.state.txHash = txHash;
        this.state.status = 'success';
        this.render();
        this.options.onSuccess(txHash, this.state.orderId);

      } catch (e) {
        console.error('Verification error:', e);
        this.state.error = 'Failed to verify transaction. Please try again.';
        this.state.status = 'idle';
        this.render();
      }
    }

    // Payment tracking
    loadProcessedPayments() {
      try {
        return JSON.parse(localStorage.getItem('ftw-payments') || '{}');
      } catch {
        return {};
      }
    }

    isPaymentProcessed(hash) {
      return this.processedPayments.hasOwnProperty(hash);
    }

    savePayment(hash) {
      this.processedPayments[hash] = {
        orderId: this.state.orderId,
        amount: this.state.funAmount,
        timestamp: Date.now()
      };
      localStorage.setItem('ftw-payments', JSON.stringify(this.processedPayments));
    }

    // Copy to clipboard
    copy(text) {
      navigator.clipboard.writeText(text);
      const btn = this.container.querySelector('.ftw-copy-btn');
      if (btn) {
        const orig = btn.textContent;
        btn.textContent = '✓ Copied';
        setTimeout(() => btn.textContent = orig, 2000);
      }
    }

    // Generate QR code (simple implementation)
    generateQRCode() {
      const data = encodeURIComponent(`ethereum:${this.state.walletAddress}`);
      return `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${data}`;
    }

    // Inject styles
    injectStyles() {
      if (document.getElementById('ftw-styles')) return;

      const styles = document.createElement('style');
      styles.id = 'ftw-styles';
      styles.textContent = `
        .ftw-container {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: linear-gradient(145deg, #111118 0%, #0a0a0f 100%);
          border: 1px solid #2a2a3a;
          border-radius: 16px;
          padding: 24px;
          max-width: 380px;
          color: #fff;
          box-sizing: border-box;
        }
        .ftw-container * { box-sizing: border-box; }
        .ftw-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .ftw-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 700;
          font-size: 16px;
        }
        .ftw-logo-icon {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, #ff2d78, #ff5c9a);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 800;
        }
        .ftw-order-info {
          text-align: right;
          font-size: 11px;
          color: #6a6a7a;
        }
        .ftw-timer {
          color: #ffd700;
          font-weight: 600;
        }
        .ftw-amount-box {
          background: rgba(255, 45, 120, 0.1);
          border: 1px solid rgba(255, 45, 120, 0.3);
          border-radius: 12px;
          padding: 16px;
          text-align: center;
          margin-bottom: 20px;
        }
        .ftw-amount-label {
          font-size: 12px;
          color: #a0a0b0;
          margin-bottom: 4px;
        }
        .ftw-amount-value {
          font-size: 28px;
          font-weight: 700;
          color: #ff2d78;
        }
        .ftw-amount-usd {
          font-size: 13px;
          color: #6a6a7a;
          margin-top: 4px;
        }
        .ftw-qr-section {
          text-align: center;
          margin-bottom: 20px;
        }
        .ftw-qr-label {
          font-size: 13px;
          color: #a0a0b0;
          margin-bottom: 12px;
        }
        .ftw-qr-code {
          background: #fff;
          padding: 12px;
          border-radius: 12px;
          display: inline-block;
          margin-bottom: 16px;
        }
        .ftw-qr-code img {
          display: block;
          width: 150px;
          height: 150px;
        }
        .ftw-address-box {
          background: #0a0a0f;
          border: 1px solid #2a2a3a;
          border-radius: 8px;
          padding: 12px;
          margin-bottom: 12px;
        }
        .ftw-address-label {
          font-size: 11px;
          color: #6a6a7a;
          margin-bottom: 6px;
        }
        .ftw-address {
          font-family: monospace;
          font-size: 11px;
          color: #00f5d4;
          word-break: break-all;
          line-height: 1.4;
        }
        .ftw-btn {
          width: 100%;
          padding: 14px;
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .ftw-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .ftw-btn-primary {
          background: linear-gradient(135deg, #ff2d78, #ff5c9a);
          color: #fff;
        }
        .ftw-btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 20px rgba(255, 45, 120, 0.4);
        }
        .ftw-btn-secondary {
          background: #1a1a24;
          color: #fff;
          border: 1px solid #2a2a3a;
        }
        .ftw-btn-secondary:hover:not(:disabled) {
          border-color: #ff2d78;
        }
        .ftw-btn-success {
          background: linear-gradient(135deg, #00f5d4, #00d4aa);
          color: #0a0a0f;
        }
        .ftw-divider {
          display: flex;
          align-items: center;
          margin: 16px 0;
          color: #6a6a7a;
          font-size: 12px;
        }
        .ftw-divider::before, .ftw-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #2a2a3a;
        }
        .ftw-divider span {
          padding: 0 12px;
        }
        .ftw-manual-input {
          width: 100%;
          padding: 12px;
          background: #0a0a0f;
          border: 1px solid #2a2a3a;
          border-radius: 8px;
          color: #fff;
          font-size: 12px;
          font-family: monospace;
          margin-bottom: 12px;
        }
        .ftw-manual-input:focus {
          outline: none;
          border-color: #ff2d78;
        }
        .ftw-manual-input::placeholder {
          color: #6a6a7a;
        }
        .ftw-balance {
          display: flex;
          justify-content: space-between;
          padding: 10px 12px;
          background: #0a0a0f;
          border-radius: 8px;
          margin-bottom: 12px;
          font-size: 13px;
        }
        .ftw-balance-label {
          color: #6a6a7a;
        }
        .ftw-balance-value {
          font-weight: 600;
        }
        .ftw-balance-value.sufficient {
          color: #00f5d4;
        }
        .ftw-balance-value.insufficient {
          color: #ff4757;
        }
        .ftw-error {
          background: rgba(255, 71, 87, 0.1);
          border: 1px solid #ff4757;
          color: #ff4757;
          padding: 10px 12px;
          border-radius: 8px;
          font-size: 12px;
          margin-bottom: 12px;
        }
        .ftw-warning {
          background: rgba(255, 215, 0, 0.1);
          border: 1px solid #ffd700;
          color: #ffd700;
          padding: 10px 12px;
          border-radius: 8px;
          font-size: 12px;
          margin-bottom: 12px;
        }
        .ftw-success-box {
          text-align: center;
          padding: 24px;
        }
        .ftw-success-icon {
          font-size: 48px;
          margin-bottom: 12px;
        }
        .ftw-success-title {
          font-size: 20px;
          font-weight: 700;
          color: #00f5d4;
          margin-bottom: 8px;
        }
        .ftw-success-text {
          color: #a0a0b0;
          font-size: 13px;
          margin-bottom: 16px;
        }
        .ftw-tx-link {
          display: block;
          font-family: monospace;
          font-size: 10px;
          color: #00f5d4;
          word-break: break-all;
          margin-bottom: 16px;
          text-decoration: none;
        }
        .ftw-tx-link:hover {
          text-decoration: underline;
        }
        .ftw-rate {
          text-align: center;
          font-size: 11px;
          color: #6a6a7a;
          margin-top: 16px;
        }
        .ftw-powered {
          text-align: center;
          font-size: 10px;
          color: #4a4a5a;
          margin-top: 16px;
        }
        .ftw-powered a {
          color: #ff2d78;
          text-decoration: none;
        }
        @keyframes ftw-spin {
          to { transform: rotate(360deg); }
        }
        .ftw-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: ftw-spin 0.8s linear infinite;
        }
      `;
      document.head.appendChild(styles);
    }

    // Render widget
    render() {
      const s = this.state;
      const hasSufficientBalance = parseFloat(s.balance) >= parseFloat(s.funAmount);

      // Success state
      if (s.status === 'success') {
        this.container.innerHTML = `
          <div class="ftw-container">
            <div class="ftw-success-box">
              <div class="ftw-success-icon">🎉</div>
              <div class="ftw-success-title">Payment Successful!</div>
              <div class="ftw-success-text">Order ${s.orderId}</div>
              ${s.txHash ? `<a href="https://etherscan.io/tx/${s.txHash}" target="_blank" class="ftw-tx-link">${s.txHash}</a>` : ''}
              <button class="ftw-btn ftw-btn-primary" onclick="window.FunTokenWidget.instances['${this.options.containerId}'].reset()">
                New Payment
              </button>
            </div>
            ${this.options.showBranding ? '<div class="ftw-powered">Powered by <a href="https://funtoken.io" target="_blank">FunToken</a></div>' : ''}
          </div>
        `;
        return;
      }

      // Main payment UI
      this.container.innerHTML = `
        <div class="ftw-container">
          <div class="ftw-header">
            <div class="ftw-logo">
              <div class="ftw-logo-icon">FUN</div>
              <span>Pay with FunToken</span>
            </div>
            <div class="ftw-order-info">
              <div>${s.orderId}</div>
              <div class="ftw-timer">${s.timeLeft || '--:--'}</div>
            </div>
          </div>

          <div class="ftw-amount-box">
            <div class="ftw-amount-label">Amount Due</div>
            <div class="ftw-amount-value">${s.funAmount} FUN</div>
            <div class="ftw-amount-usd">≈ $${this.options.amount.toFixed(2)} USD</div>
          </div>

          <div class="ftw-qr-section">
            <div class="ftw-qr-label">📱 Scan with your wallet</div>
            <div class="ftw-qr-code">
              <img src="${this.generateQRCode()}" alt="QR Code" />
            </div>
            <div class="ftw-address-box">
              <div class="ftw-address-label">Send to:</div>
              <div class="ftw-address">${s.walletAddress}</div>
            </div>
            <button class="ftw-btn ftw-btn-secondary ftw-copy-btn" onclick="window.FunTokenWidget.instances['${this.options.containerId}'].copy('${s.walletAddress}')">
              📋 Copy Address
            </button>
          </div>

          ${s.error ? `<div class="ftw-error">❌ ${s.error}</div>` : ''}

          ${s.account ? `
            <div class="ftw-balance">
              <span class="ftw-balance-label">Your Balance:</span>
              <span class="ftw-balance-value ${hasSufficientBalance ? 'sufficient' : 'insufficient'}">
                ${parseFloat(s.balance).toFixed(2)} FUN
              </span>
            </div>
            ${s.chainId !== 1 ? '<div class="ftw-warning">⚠️ Switch to Ethereum Mainnet</div>' : ''}
            <button class="ftw-btn ftw-btn-success" 
              ${s.status === 'processing' || !hasSufficientBalance || s.chainId !== 1 ? 'disabled' : ''}
              onclick="window.FunTokenWidget.instances['${this.options.containerId}'].sendPayment()">
              ${s.status === 'processing' ? '<span class="ftw-spinner"></span> Processing...' : `⚡ Pay ${s.funAmount} FUN`}
            </button>
          ` : `
            <button class="ftw-btn ftw-btn-primary" 
              ${s.status === 'connecting' ? 'disabled' : ''}
              onclick="window.FunTokenWidget.instances['${this.options.containerId}'].connectWallet()">
              ${s.status === 'connecting' ? '<span class="ftw-spinner"></span> Connecting...' : '🦊 Connect Wallet'}
            </button>
          `}

          <div class="ftw-divider"><span>or verify existing payment</span></div>

          <input type="text" class="ftw-manual-input" placeholder="Paste transaction hash (0x...)" id="ftw-tx-input-${this.options.containerId}" />
          <button class="ftw-btn ftw-btn-secondary" onclick="window.FunTokenWidget.instances['${this.options.containerId}'].verifyTransaction(document.getElementById('ftw-tx-input-${this.options.containerId}').value)">
            🔍 Verify Payment
          </button>

          <div class="ftw-rate">1 FUN = $${s.funPrice.toFixed(6)} USD</div>
          ${this.options.showBranding ? '<div class="ftw-powered">Powered by <a href="https://funtoken.io" target="_blank">FunToken</a></div>' : ''}
        </div>
      `;
    }

    // Reset widget
    reset() {
      this.state.status = 'idle';
      this.state.txHash = null;
      this.state.error = null;
      this.assignWallet();
      this.state.orderId = this.generateOrderId();
      this.state.expiresAt = Date.now() + (this.options.orderExpiry * 60 * 1000);
      this.render();
    }

    // Destroy widget
    destroy() {
      if (this.expiryInterval) clearInterval(this.expiryInterval);
      if (this.container) this.container.innerHTML = '';
    }
  }

  // Global API
  window.FunTokenWidget = {
    instances: {},

    init: function(options) {
      const widget = new FunTokenPaymentWidget(options);
      this.instances[options.containerId || 'funtoken-payment'] = widget;
      
      // Load ethers.js if not present
      if (typeof window.ethers === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/ethers/6.9.0/ethers.umd.min.js';
        script.onload = () => widget.init();
        document.head.appendChild(script);
      } else {
        widget.init();
      }

      return widget;
    },

    getInstance: function(containerId) {
      return this.instances[containerId || 'funtoken-payment'];
    }
  };

})(window, document);
