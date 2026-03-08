import { useEffect, useState } from "react"
import { Card } from "../models/Card"

type CardViewProps = {
    card: Card
    width: number
    height?: number
    artVersion?: number
}

export function CardView({ card, width, height, artVersion }: CardViewProps) {
    const meta = (card as any).meta ?? card
    const order = meta.order
    const id = meta.id

    // Either on the CardMeta (meta) or directly on card, depending how Card is implemented
    const isInvalid =
        meta.invalidUnderDeadlyImpulse === true ||
        (card as any).invalidUnderDeadlyImpulse === true

    // mount animation
    const [enter, setEnter] = useState(false);
        useEffect(() => {
        const t = requestAnimationFrame(() => setEnter(true));
        return () => cancelAnimationFrame(t);
        }, []);

    return (
        <div
            style={{
                width,
                height,
                position: 'relative',
                filter: isInvalid ? 'grayscale(100%) brightness(0.9)' : 'none',
                transition: 'filter 0.2s ease',
            }}
        >
            <img
                src={`${import.meta.env.BASE_URL}cards/Gael_${order}.webp?v=${artVersion}`}
                alt={id}
                width={width}
                height={height}
                className={enter ? "card-enter-active" : "card-enter"}
                style={{
                borderRadius: 8,
                boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
                objectFit: "cover",
                }}
            />
            {isInvalid && (
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: 8,
                        background: 'rgba(0,0,0,0.25)',
                    }}
                />
            )}
        </div>
    )
}
