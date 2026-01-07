// Simple QR Code component using canvas
// In production, you'd use qrcode.react library

import { useEffect, useRef } from 'react'

function QRCode({ value, size = 200 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    // Simple visual placeholder for QR code
    // In production, use qrcode.react or similar library
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    
    // Clear canvas
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, size, size)
    
    // Draw a pattern that looks like QR code
    ctx.fillStyle = '#000000'
    
    // Position detection patterns (corners)
    const drawPositionPattern = (x, y, s) => {
      ctx.fillRect(x, y, s * 7, s * 7)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(x + s, y + s, s * 5, s * 5)
      ctx.fillStyle = '#000000'
      ctx.fillRect(x + s * 2, y + s * 2, s * 3, s * 3)
    }
    
    const moduleSize = size / 25
    
    drawPositionPattern(moduleSize * 2, moduleSize * 2, moduleSize)
    drawPositionPattern(size - moduleSize * 9, moduleSize * 2, moduleSize)
    drawPositionPattern(moduleSize * 2, size - moduleSize * 9, moduleSize)
    
    // Draw random modules for visual effect
    for (let i = 0; i < 200; i++) {
      const x = Math.floor(Math.random() * 25)
      const y = Math.floor(Math.random() * 25)
      
      // Skip position pattern areas
      if ((x < 9 && y < 9) || (x > 15 && y < 9) || (x < 9 && y > 15)) continue
      
      if (Math.random() > 0.5) {
        ctx.fillRect(x * moduleSize, y * moduleSize, moduleSize - 1, moduleSize - 1)
      }
    }
    
    // Add FUN logo in center
    ctx.fillStyle = '#ff2d78'
    const centerSize = moduleSize * 5
    const centerX = (size - centerSize) / 2
    const centerY = (size - centerSize) / 2
    ctx.fillRect(centerX, centerY, centerSize, centerSize)
    
    ctx.fillStyle = '#ffffff'
    ctx.font = `bold ${moduleSize * 2}px Arial`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('FUN', size / 2, size / 2)
    
  }, [value, size])

  return (
    <canvas 
      ref={canvasRef} 
      width={size} 
      height={size}
      style={{ borderRadius: '12px' }}
    />
  )
}

export default QRCode
