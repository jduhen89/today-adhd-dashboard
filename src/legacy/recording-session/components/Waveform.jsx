import { useEffect, useRef } from 'react'
import './Waveform.css'

/** Animated single-line waveform drawn on a 2x canvas that fills its container. */
export default function Waveform() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let width
    let height
    let time = 0
    let frameId

    function resizeCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect()
      canvas.width = rect.width * 2
      canvas.height = rect.height * 2
      ctx.scale(2, 2)
      width = rect.width
      height = rect.height
    }

    function drawWave() {
      ctx.clearRect(0, 0, width, height)
      ctx.beginPath()
      ctx.lineWidth = 1
      ctx.strokeStyle = '#000000'

      for (let i = 0; i <= width; i += 4) {
        const freq1 = 0.006
        const freq2 = 0.015
        let y = Math.sin(i * freq1 + time) * 30
        y += Math.sin(i * freq2 - time * 1.2) * 15
        y = height / 2 + y - 20
        if (i === 0) ctx.moveTo(i, y)
        else ctx.lineTo(i, y)
      }
      ctx.stroke()

      time += 0.04
      frameId = requestAnimationFrame(drawWave)
    }

    window.addEventListener('resize', resizeCanvas)
    resizeCanvas()
    drawWave()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(frameId)
    }
  }, [])

  return (
    <div className="waveform-container">
      <canvas ref={canvasRef}></canvas>
    </div>
  )
}
