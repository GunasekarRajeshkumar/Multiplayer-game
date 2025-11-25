import { useRef, useEffect, useState } from 'react'
import './DrawingCanvas.css'

interface DrawingCanvasProps {
  isDrawing: boolean
  onDrawingUpdate: (data: any) => void
  onClear?: () => void
  disabled: boolean
}

const DrawingCanvas = ({ isDrawing, onDrawingUpdate, onClear, disabled }: DrawingCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawingState, setIsDrawingState] = useState(false)
  const [color, setColor] = useState('#000000')
  const [brushSize, setBrushSize] = useState(5)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }, [])

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (disabled || !isDrawing) return
    setIsDrawingState(true)
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    ctx.beginPath()
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top)
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawingState || disabled || !isDrawing) return
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top)
    ctx.strokeStyle = color
    ctx.lineWidth = brushSize
    ctx.stroke()

    // Send drawing update
    onDrawingUpdate({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      color,
      brushSize
    })
  }

  const stopDrawing = () => {
    setIsDrawingState(false)
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (onClear) {
      onClear()
    }
  }

  const colors = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF']

  return (
    <div className="drawing-canvas-container">
      {isDrawing && !disabled && (
        <div className="canvas-tools">
          <div className="color-picker">
            {colors.map(c => (
              <button
                key={c}
                className={`color-btn ${color === c ? 'active' : ''}`}
                style={{ backgroundColor: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
          <div className="brush-size">
            <label>Size: {brushSize}px</label>
            <input
              type="range"
              min="1"
              max="20"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
            />
          </div>
          <button className="clear-btn" onClick={clearCanvas}>
            Clear
          </button>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={`drawing-canvas ${disabled ? 'disabled' : ''}`}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
      />
      {disabled && (
        <div className="canvas-overlay">
          <p>Waiting for game to start...</p>
        </div>
      )}
      {!isDrawing && !disabled && (
        <div className="canvas-overlay">
          <p>You're guessing! Watch the drawing.</p>
        </div>
      )}
    </div>
  )
}

export default DrawingCanvas

