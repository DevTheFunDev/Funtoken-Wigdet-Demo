import { useState } from 'react'

function Widget() {
  const [copiedSection, setCopiedSection] = useState(null)

  const copyCode = (code, section) => {
    navigator.clipboard.writeText(code)
    setCopiedSection(section)
    setTimeout(() => setCopiedSection(null), 2000)
  }

  const basicCode = `<!-- Container -->
<div id="funtoken-payment"></div>

<!-- Widget Script -->
<script src="https://funstore.io/widget/funtoken-widget.js"></script>

<!-- Initialize -->
<script>
  FunTokenWidget.init({
    containerId: 'funtoken-payment',
    amount: 1.00,
    wallets: [
      '0xYOUR_WALLET_ADDRESS_1',
      '0xYOUR_WALLET_ADDRESS_2'
    ],
    onSuccess: (txHash, orderId) => {
      console.log('Payment received!', txHash);
    }
  });
</script>`

  const ecommerceCode = `FunTokenWidget.init({
  containerId: 'checkout-payment',
  amount: cartTotal,
  orderId: 'ORDER-' + Date.now(),
  wallets: ['0x742d35Cc...', '0x8ba1f109...'],
  onSuccess: (txHash, orderId) => {
    // Update your backend
    fetch('/api/orders/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, txHash })
    }).then(() => {
      window.location.href = '/thank-you';
    });
  },
  onError: (error) => {
    alert('Payment failed: ' + error.message);
  }
});`

  const donationCode = `FunTokenWidget.init({
  containerId: 'donate-box',
  amount: donationAmount,
  wallets: ['0xYOUR_CHARITY_WALLET'],
  showBranding: true,
  onSuccess: (txHash) => {
    showThankYouMessage();
    trackDonation(txHash);
  }
});`

  const apiCode = `// Get widget instance
const widget = FunTokenWidget.getInstance('funtoken-payment');

// Reset widget (generates new order)
widget.reset();

// Programmatically verify a transaction
widget.verifyTransaction('0x123...');

// Connect wallet manually
widget.connectWallet();

// Destroy widget
widget.destroy();`

  return (
    <div className="widget-page animate-fade-in">
      {/* Hero Section */}
      <div className="widget-hero">
        <div className="widget-hero-badge">🔌 Embeddable Payment Solution</div>
        <h1>FunToken Payment Widget</h1>
        <p className="widget-hero-subtitle">
          Accept FUN token payments on any website with just a few lines of code.
          <br />
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            This store is a live demo — try the checkout to see the widget in action!
          </span>
        </p>
        <div className="widget-hero-actions">
          <a href="/widget/funtoken-widget.js" download className="btn btn-primary">
            📥 Download Widget
          </a>
          <a href="#quick-start" className="btn btn-secondary">
            📖 Documentation
          </a>
        </div>
        <div style={{ marginTop: '2rem', display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--pink-primary)' }}>Real Payments</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>On Ethereum Mainnet</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--cyan-primary)' }}>On-Chain Verified</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Blockchain confirmation</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--success)' }}>API Included</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Orders & verification</div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="widget-features">
        <div className="widget-feature">
          <div className="widget-feature-icon">⚡</div>
          <h3>Drop-in Integration</h3>
          <p>Just one script tag. No build tools, no npm, no complexity.</p>
        </div>
        <div className="widget-feature">
          <div className="widget-feature-icon">🔄</div>
          <h3>Auto Wallet Rotation</h3>
          <p>Automatically rotates through your wallet addresses for each order.</p>
        </div>
        <div className="widget-feature">
          <div className="widget-feature-icon">📱</div>
          <h3>QR Code Payments</h3>
          <p>Customers can scan with any Web3 wallet or XFUN Wallet.</p>
        </div>
        <div className="widget-feature">
          <div className="widget-feature-icon">🦊</div>
          <h3>MetaMask Support</h3>
          <p>Direct payments with one-click MetaMask integration.</p>
        </div>
        <div className="widget-feature">
          <div className="widget-feature-icon">💹</div>
          <h3>Live Pricing</h3>
          <p>Real-time FUN/USD rates from CoinGecko API.</p>
        </div>
        <div className="widget-feature">
          <div className="widget-feature-icon">🔒</div>
          <h3>Duplicate Prevention</h3>
          <p>Each transaction can only be used once. No double-spending.</p>
        </div>
      </div>

      {/* Live Demo */}
      <div className="widget-section" id="demo">
        <h2>🎮 Live Demo</h2>
        <p className="widget-section-desc">
          This is a live, working widget. Try connecting your wallet!
        </p>
        <div className="widget-demo-container">
          <div id="demo-widget"></div>
        </div>
      </div>

      {/* Quick Start */}
      <div className="widget-section" id="quick-start">
        <h2>🚀 Quick Start</h2>
        <p className="widget-section-desc">
          Add the widget to your site in under 2 minutes
        </p>
        
        <div className="code-block">
          <div className="code-header">
            <span>HTML</span>
            <button 
              className="copy-btn"
              onClick={() => copyCode(basicCode, 'basic')}
            >
              {copiedSection === 'basic' ? '✓ Copied!' : '📋 Copy'}
            </button>
          </div>
          <pre><code>{basicCode}</code></pre>
        </div>

        <div className="widget-steps">
          <div className="widget-step">
            <div className="widget-step-num">1</div>
            <div>
              <h4>Add a container div</h4>
              <p>This is where the widget will render</p>
            </div>
          </div>
          <div className="widget-step">
            <div className="widget-step-num">2</div>
            <div>
              <h4>Include the script</h4>
              <p>Load the widget JavaScript file</p>
            </div>
          </div>
          <div className="widget-step">
            <div className="widget-step-num">3</div>
            <div>
              <h4>Initialize with your wallets</h4>
              <p>Set your amount and wallet addresses</p>
            </div>
          </div>
        </div>
      </div>

      {/* Configuration */}
      <div className="widget-section" id="config">
        <h2>⚙️ Configuration Options</h2>
        
        <div className="config-table-wrapper">
          <table className="config-table">
            <thead>
              <tr>
                <th>Option</th>
                <th>Type</th>
                <th>Default</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>containerId</code></td>
                <td>string</td>
                <td>'funtoken-payment'</td>
                <td>ID of the container element</td>
              </tr>
              <tr>
                <td><code>amount</code></td>
                <td>number</td>
                <td>1.00</td>
                <td>Amount in USD to charge</td>
              </tr>
              <tr>
                <td><code>wallets</code></td>
                <td>array</td>
                <td>[]</td>
                <td>Your wallet addresses (required)</td>
              </tr>
              <tr>
                <td><code>orderId</code></td>
                <td>string</td>
                <td>auto-generated</td>
                <td>Custom order ID</td>
              </tr>
              <tr>
                <td><code>orderExpiry</code></td>
                <td>number</td>
                <td>30</td>
                <td>Minutes until order expires</td>
              </tr>
              <tr>
                <td><code>showBranding</code></td>
                <td>boolean</td>
                <td>true</td>
                <td>Show "Powered by FunToken"</td>
              </tr>
              <tr>
                <td><code>onSuccess</code></td>
                <td>function</td>
                <td>() =&gt; {'{}'}</td>
                <td>Callback when payment succeeds</td>
              </tr>
              <tr>
                <td><code>onError</code></td>
                <td>function</td>
                <td>() =&gt; {'{}'}</td>
                <td>Callback when error occurs</td>
              </tr>
              <tr>
                <td><code>onInit</code></td>
                <td>function</td>
                <td>() =&gt; {'{}'}</td>
                <td>Callback when widget initializes</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Examples */}
      <div className="widget-section" id="examples">
        <h2>💡 Examples</h2>

        <h3>E-commerce Checkout</h3>
        <p className="widget-section-desc">
          Complete checkout flow with backend confirmation
        </p>
        <div className="code-block">
          <div className="code-header">
            <span>JavaScript</span>
            <button 
              className="copy-btn"
              onClick={() => copyCode(ecommerceCode, 'ecommerce')}
            >
              {copiedSection === 'ecommerce' ? '✓ Copied!' : '📋 Copy'}
            </button>
          </div>
          <pre><code>{ecommerceCode}</code></pre>
        </div>

        <h3>Donations</h3>
        <p className="widget-section-desc">
          Accept crypto donations on your site
        </p>
        <div className="code-block">
          <div className="code-header">
            <span>JavaScript</span>
            <button 
              className="copy-btn"
              onClick={() => copyCode(donationCode, 'donation')}
            >
              {copiedSection === 'donation' ? '✓ Copied!' : '📋 Copy'}
            </button>
          </div>
          <pre><code>{donationCode}</code></pre>
        </div>
      </div>

      {/* API */}
      <div className="widget-section" id="api">
        <h2>📘 API Methods</h2>
        <p className="widget-section-desc">
          Control the widget programmatically
        </p>
        <div className="code-block">
          <div className="code-header">
            <span>JavaScript</span>
            <button 
              className="copy-btn"
              onClick={() => copyCode(apiCode, 'api')}
            >
              {copiedSection === 'api' ? '✓ Copied!' : '📋 Copy'}
            </button>
          </div>
          <pre><code>{apiCode}</code></pre>
        </div>
      </div>

      {/* Security */}
      <div className="widget-section" id="security">
        <h2>🔒 Security</h2>
        <div className="security-grid">
          <div className="security-item">
            <h4>✓ No Private Keys</h4>
            <p>Widget never handles or stores private keys</p>
          </div>
          <div className="security-item">
            <h4>✓ On-Chain Verification</h4>
            <p>All transactions verified on Ethereum mainnet</p>
          </div>
          <div className="security-item">
            <h4>✓ Duplicate Prevention</h4>
            <p>Each tx hash can only be used once</p>
          </div>
          <div className="security-item">
            <h4>✓ Address Validation</h4>
            <p>Only valid Ethereum addresses accepted</p>
          </div>
        </div>
      </div>

      {/* Backend API */}
      <div className="widget-section" id="backend-api">
        <h2>🗄️ Backend API</h2>
        <p className="widget-section-desc">
          The widget includes serverless API endpoints for order management and payment verification.
          Deploy to Vercel and these endpoints are automatically available.
        </p>

        <h3>POST /api/orders</h3>
        <p className="widget-section-desc">Create a new payment order</p>
        <div className="code-block">
          <div className="code-header">
            <span>Request</span>
          </div>
          <pre><code>{`fetch('/api/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    amount: 1.00,
    currency: 'USD',
    metadata: { productId: '123', customer: 'user@email.com' }
  })
})`}</code></pre>
        </div>
        <div className="code-block">
          <div className="code-header">
            <span>Response</span>
          </div>
          <pre><code>{`{
  "orderId": "FUN-ABC123",
  "amount": 1.00,
  "walletAddress": "0x742d35Cc...",
  "status": "pending",
  "expiresAt": "2024-01-01T12:30:00Z"
}`}</code></pre>
        </div>

        <h3>POST /api/verify</h3>
        <p className="widget-section-desc">Verify a payment transaction on-chain</p>
        <div className="code-block">
          <div className="code-header">
            <span>Request</span>
          </div>
          <pre><code>{`fetch('/api/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    txHash: '0x123...',
    orderId: 'FUN-ABC123',
    expectedAmount: 532.45
  })
})`}</code></pre>
        </div>
        <div className="code-block">
          <div className="code-header">
            <span>Response (Success)</span>
          </div>
          <pre><code>{`{
  "valid": true,
  "orderId": "FUN-ABC123",
  "txHash": "0x123...",
  "from": "0xabc...",
  "to": "0x742d35Cc...",
  "amount": 532.45,
  "blockNumber": 12345678
}`}</code></pre>
        </div>
        <div className="code-block">
          <div className="code-header">
            <span>Response (Error)</span>
          </div>
          <pre><code>{`{
  "valid": false,
  "error": "Insufficient amount. Sent: 100 FUN, Required: 532.45 FUN"
}`}</code></pre>
        </div>

        <h3>GET /api/price</h3>
        <p className="widget-section-desc">Get current FUN token price</p>
        <div className="code-block">
          <div className="code-header">
            <span>Response</span>
          </div>
          <pre><code>{`{
  "symbol": "FUN",
  "price": 0.00188,
  "change24h": 2.5,
  "updatedAt": "2024-01-01T12:00:00Z"
}`}</code></pre>
        </div>
      </div>

      {/* Download */}
      <div className="widget-section widget-cta">
        <h2>Ready to Accept FunToken?</h2>
        <p>Download the widget and start accepting FUN payments today!</p>
        <div className="widget-cta-buttons">
          <a href="/widget/funtoken-widget.js" download className="btn btn-primary btn-lg">
            📥 Download funtoken-widget.js
          </a>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-lg">
            ⭐ View on GitHub
          </a>
        </div>
      </div>
    </div>
  )
}

export default Widget
