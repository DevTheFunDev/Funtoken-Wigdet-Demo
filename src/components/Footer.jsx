function Footer({ funPrice }) {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <div className="footer-brand">
            <div className="footer-logo">FUN</div>
            <span className="footer-name">FUN Store</span>
          </div>
          <p className="footer-description">
            The future of fashion meets blockchain. Every item just $1 paid in FunToken. 
            Fast, secure, and transparent transactions powered by the Ethereum blockchain.
          </p>
        </div>

        <div>
          <h4 className="footer-title">Shop</h4>
          <ul className="footer-links">
            <li><a href="/">All Products</a></li>
            <li><a href="/?category=tshirts">T-Shirts</a></li>
            <li><a href="/?category=hoodies">Hoodies</a></li>
            <li><a href="/?category=accessories">Accessories</a></li>
          </ul>
        </div>

        <div>
          <h4 className="footer-title">FunToken</h4>
          <ul className="footer-links">
            <li><a href="https://funtoken.io" target="_blank" rel="noopener noreferrer">Official Website</a></li>
            <li><a href="https://coinmarketcap.com/currencies/funtoken/" target="_blank" rel="noopener noreferrer">CoinMarketCap</a></li>
            <li><a href="https://www.coingecko.com/en/coins/funtoken" target="_blank" rel="noopener noreferrer">CoinGecko</a></li>
            <li><a href="https://etherscan.io/token/0x419d0d8bdd9af5e606ae2232ed285aff190e711b" target="_blank" rel="noopener noreferrer">Etherscan</a></li>
          </ul>
        </div>

        <div>
          <h4 className="footer-title">Support</h4>
          <ul className="footer-links">
            <li><a href="#">FAQ</a></li>
            <li><a href="#">Shipping Info</a></li>
            <li><a href="#">Returns</a></li>
            <li><a href="#">Contact Us</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2025 FUN Store. All rights reserved. Powered by FunToken.</p>
        <p>Current FUN Price: <span style={{ color: '#00f5d4', fontWeight: 700 }}>${funPrice.toFixed(5)}</span></p>
      </div>
    </footer>
  )
}

export default Footer
