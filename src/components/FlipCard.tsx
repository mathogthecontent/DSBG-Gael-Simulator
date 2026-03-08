// src/components/FlipCard.tsx
import { forwardRef, useImperativeHandle, useState } from 'react'

export type FlipCardHandle = {
  flip: () => void
}

type Props = {
  front: React.ReactNode
  back: React.ReactNode
  width: number
  height: number
  pending?: boolean
}

export const FlipCard = forwardRef<FlipCardHandle, Props>(
  ({ front, back, width, height, pending }, ref) => {
    const [flipped, setFlipped] = useState(false)

    useImperativeHandle(ref, () => ({
      flip() {
        setFlipped(true)
      }
    }))

    return (
      <div
        className={`flip-card card-item ${pending ? 'pending-back' : ''}`}
        style={{ width, height }}
      >
        <div className={`flip-inner ${flipped ? 'flipped' : ''}`}>
          <div className="flip-front">{front}</div>
          <div className="flip-back">{back}</div>
        </div>
      </div>
    )
  }
)
