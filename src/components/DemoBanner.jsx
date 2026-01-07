import { useState } from 'react'
import { Link } from 'react-router-dom'

function DemoBanner() {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  return (
    <div className="demo-banner">
      <div className="demo-banner-content">
        <span className="demo-banner-badge">DEMO</span>
        <p>
          This store demonstrates the <Link to="/widget">FunToken Payment Widget</Link> — 
          a drop-in solution for accepting FUN token payments on any website.
        </p>
        <Link to="/widget" className="demo-banner-cta">
          Get the Widget →
        </Link>
      </div>
      <button className="demo-banner-close" onClick={() => setDismissed(true)}>×</button>
    </div>
  )
}

export default DemoBanner
