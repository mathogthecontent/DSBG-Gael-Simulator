import './index.css'
import { useRef, useState, useEffect } from 'react'
import { CARDS, getDataOrder, type CardPhase } from './data/cards'
import { Card } from './models/Card'
import { CardView } from './components/CardView'
import { DeckEngine } from './DeckEngine'

let engine = new DeckEngine(CARDS)

export default function App() {
    const INITIAL_HEALTH: { [key: number]: number } = { 1: 70, 2: 60, 3: 50 }
    const [health, setHealth] = useState<{ [key: number]: number }>(INITIAL_HEALTH)
    const [phase, setPhase] = useState(1)
    const [drawDeck, setDrawDeck] = useState<number | null>(null)
    const [comboActive, setComboActive] = useState(false)
    const [open, setOpen] = useState(false)
    
    // NORMAL CARDS ONLY
    const [hand, setHand] = useState<Card[]>([])
    
    const [artVersion, setArtVersion] = useState(0)
    
    // LIGHTNING STORM — OUTSIDE THE HAND
    const [stormCard, setStormCard] = useState<Card | null>(null)
    const [stormQueued, setStormQueued] = useState(false)
    const [stormVisible, setStormVisible] = useState(false)
    const [stormX, setStormX] = useState(0)
    const [stormNeedsBump, setStormNeedsBump] = useState(false)
    
    // show/hide horizontal scroll bar depending on actual need
    const [needsScroll, setNeedsScroll] = useState(false)
    
    const cardsRowRef = useRef<HTMLDivElement>(null)
    
    const cardWidth = 300
    const cardHeight = cardWidth * (1040 / 745)
    
    // Focus Tokens uses same ratio but horizontal
    const focusWidth = cardHeight
    const focusHeight = cardWidth
    
    // base layout spacers
    const GAP_BASE = 5
    const LEFT_PAD_BASE = 20
    // tighten vertical spacing to reduce the big white gap
    const SPACE_BETWEEN_DATA_CARD_AND_CARD_ROW = 0
    const ROW_TOP_PAD = 16
    const RIGHT_GUTTER = 16
    
    // slot width is card + gap
    const SLOT = (gap: number) => cardWidth + gap
    
    const [tokens, setTokens] = useState(0)
    const [hoverToken, setHoverToken] = useState<number | null>(null)
    
    const [playerCountStr, setPlayerCountStr] = useState('')   // '' initially
    const playerCount = playerCountStr === '' ? NaN : Number(playerCountStr)
    const endByTokens = Number.isFinite(playerCount) && tokens >= playerCount + 2
    
    const wasStaggered = tokens === playerCount + 2
    
    const [pendingOpening, setPendingOpening] = useState(false)
    const [pendingRemoveStaggerAfter, setPendingRemoveStaggerAfter] = useState<1 | 2 | 3 | null>(null)
    
    const [deck9Available, setDeck9Available] = useState(false)
    
    const [isCharacterTurn, setIsCharacterTurn] = useState(false)
    const [pendingLightningTail, setPendingLightningTail] = useState(false)
    
    useEffect(() => {
        if (endByTokens) {
            setComboActive(false)
            setPendingOpening(false)
            setPendingRemoveStaggerAfter(null)
        }
    }, [endByTokens])
        
    
    function resetStorm() {
        setStormCard(null)
        setStormQueued(false)
        setStormVisible(false)
        setStormNeedsBump(false)
        setStormX(0)
    }
    
    
    useEffect(() => {
        const orders = new Set<number>()

        CARDS.forEach(c => orders.add(c.order))

        for (const order of orders) {
            const img = new Image()
            img.src = `${import.meta.env.BASE_URL}cards/Gael_${order}.webp`
        }
    }, [])
        useEffect(() => {
        const orders = new Set<number>()
        CARDS.forEach(c => orders.add(c.order))

        for (const order of orders) {
            const img = new Image()
            img.src = `${import.meta.env.BASE_URL}cards/Gael_${order}.webp`
            img.decode().catch(() => {})
        }
    }, [])
    
    
    function shuffleDecks() {
        engine = new DeckEngine(CARDS)
        setDrawDeck(engine.getInitialDeck(phase as CardPhase))
        setHand([])
        setComboActive(false)
        resetStorm()
        setTokens(0)
        setPendingOpening(false)
        setPendingRemoveStaggerAfter(null)
        setIsCharacterTurn(false)
        setPendingLightningTail(false)
    }
    
    useEffect(() => {
        if (cardsRowRef.current) {
            cardsRowRef.current.scrollLeft = cardsRowRef.current.scrollWidth
        }
    }, [hand, stormVisible, stormX])
    
    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : ''
    }, [open])
    
    //useEffect(() => {
    //    function onKey(e: KeyboardEvent) {
    //        if (e.code === 'Space') {
    //            e.preventDefault()
    //            handleDraw()
    //        }
    //        if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
    //            e.preventDefault()
    //            clearAll()
    //        }
    //    }
    //    window.addEventListener('keydown', onKey)
    //    return () => window.removeEventListener('keydown', onKey)
    //    // eslint-disable-next-line react-hooks/exhaustive-deps
    //}, [drawDeck, stormQueued, stormVisible, stormNeedsBump, comboActive])
    
    // when phase changes, reset all
    useEffect(() => {
        setDrawDeck(engine.getInitialDeck(phase as CardPhase))
        setHand([])
        setComboActive(false)
        resetStorm()
        setNeedsScroll(false)
        setPendingOpening(false)
        setPendingRemoveStaggerAfter(null)
        setIsCharacterTurn(false)
        setPendingLightningTail(false)
        if (phase === 3) {
            setDeck9Available(true)
            engine.resetDecks(phase as CardPhase, [9, 10, 11, 12])
        }
    }, [phase])
    
    function handleDraw() {
        setDeck9Available(false)
        
        // 0) If there is an unresolved opening, resolve it instead of drawing
        if (pendingOpening) {
            resolveOpening()
            return
        }
        
        // 1) If LS is queued and not visible yet, insert LS now
        if (stormQueued && !stormVisible) {
            drawStormIntoOverlay()
            return
        }
        
        // 2) If LS just appeared, this click ONLY slides LS to newest+1 (no draw)
        if (stormVisible && stormNeedsBump) {
            bumpStormOnly()
            return
        }
        
        // 3) Otherwise draw a normal card
        if (drawDeck !== null) {
            drawNormalCard()
        }
    }
    
    function drawStormIntoOverlay() {
        const meta = engine.drawLightning()
        const card = new Card(meta)
        const newestIdx = hand.length - 1
        const initialIndex = Math.max(0, newestIdx + 1) // insert after the latest card
        setStormX(initialIndex * SLOT(GAP_BASE))
        setStormCard(card)
        setStormVisible(true)
        setStormQueued(false)
        setStormNeedsBump(true) // next click: move only
    }
    
    // move LS to newest+1 only; do NOT draw a card here
    function bumpStormOnly() {
        const newestIdx = Math.max(0, hand.length - 1)
        // LS was inserted at newest+1. Bump should slide it to newest+2,
        // leaving a visible empty slot for the upcoming draw.
        const targetIndex = newestIdx + 2
        setStormX(targetIndex * SLOT(GAP_BASE))
        setStormNeedsBump(false)
    }
    
    function drawDeck9Card() {
        const meta = engine.draw(phase as CardPhase, 9)
        const card = new Card(meta)
        setHand(prev => [...prev, card])
        setComboActive(!!meta.nextDeck)
        setDeck9Available(false)
        setDrawDeck(meta.nextDeck ?? null)
    }
    
    function drawNormalCard() {
        if (!drawDeck) return
        
        setDeck9Available(false)
        
        const meta = engine.draw(phase as CardPhase, drawDeck)
        const card = new Card(meta)
        
        if (typeof meta.removeStaggerBefore === 'number' && meta.removeStaggerBefore > 0) {
            setTokens(prev => Math.max(0, prev - meta.removeStaggerBefore!))
        }
        
        // Only create an "Opening Resolved" step if there IS a removeStaggerAfter
        if (meta.opening && meta.removeStaggerAfter && meta.removeStaggerAfter > 0) {
            setPendingOpening(true)
            setPendingRemoveStaggerAfter(meta.removeStaggerAfter)
        } else {
            setPendingOpening(false)
            setPendingRemoveStaggerAfter(null)
        }
        
        let nextDeck = meta.nextDeck ?? null
        if (nextDeck !== null && !engine.hasDeck(phase as CardPhase, nextDeck)) {
            nextDeck = null
        }
        
        setHand(prev => {
            const next = [...prev, card]
            
            // If LS is visible, reposition relative to the NEW newest card
            if (stormVisible && stormCard) {
                const newestIdx = next.length - 1
                // leave a gap if combo continues, otherwise park after the finisher
                const targetIndex = nextDeck ? newestIdx + 2 : newestIdx + 1
                setStormX(targetIndex * SLOT(GAP_BASE))
            }
            
            return next
        })
        
        setDrawDeck(nextDeck)
        setComboActive(!!nextDeck)
        
        // queue LS for the NEXT click if this card triggers it
        if (meta.specialEffect === 'lightningStorm' && !stormVisible) {
            setStormQueued(true)
            setPendingLightningTail(true)   // LS will need a second resolution after the activation
        }
    }
    
    function clearAll() {
        // Reset flags for this phase
        engine.clearTurnFlags(phase as CardPhase)
        
        // Reset decks 1–12 to their initial state
        engine.resetDecks(phase as CardPhase, [9, 10, 11, 12])
        
        // Then restore UI state
        setHand([])
        setDrawDeck(engine.getInitialDeck(phase as CardPhase))
        setComboActive(false)
        resetStorm()
        setNeedsScroll(false)
        
        setPendingOpening(false)
        setPendingRemoveStaggerAfter(null)
        setPendingLightningTail(false)
        
        if (wasStaggered) {
            setTokens(0)
            setIsCharacterTurn(true)
            setDeck9Available(false)
        } else {
            setTokens(t => Math.max(0, t - 1))
            setIsCharacterTurn(false)
            if (phase === 3) setDeck9Available(true)
        }
    }
    
    function resolveOpening() {
        if (pendingRemoveStaggerAfter && pendingRemoveStaggerAfter > 0) {
            setTokens(prev => Math.max(0, prev - pendingRemoveStaggerAfter))
        }
        setPendingOpening(false)
        setPendingRemoveStaggerAfter(null)
    }

    
    // Health adjuster for the ACTIVE phase only
    function adjustHealth(delta: number) {
        setHealth(prev => {
            const maxHP = INITIAL_HEALTH[phase]
            const curr  = prev[phase]
            const next  = Math.max(0, Math.min(maxHP, curr + delta))
            
            if (curr !== 0 && next === 0)  setTokens(playerCount + 2)
            
            return { ...prev, [phase]: next }
        })
    }
    
    const activationEndedByCombo = !comboActive && hand.length > 0
    const isDead = health[phase] === 0
    
    useEffect(() => {
        // Combo finished -> go to character turn,
        // but only after Lightning Storm's second resolution (if any)
        if (!isCharacterTurn && activationEndedByCombo && !pendingLightningTail) {
            setIsCharacterTurn(true)
        }
    }, [activationEndedByCombo, isCharacterTurn, pendingLightningTail])
    
    function nextPhase() {
        setPhase(prev => {
            const next = Math.min(3, prev + 1)
            setHealth(h => ({ ...h, [next]: INITIAL_HEALTH[next] }))
            return next
        })
        setTokens(0)
        setIsCharacterTurn(false)
    }
    
    const lightningTailStep =
        pendingLightningTail &&
        activationEndedByCombo &&
        !isCharacterTurn &&
        !isDead
    function resolveLightningTail() {
        // Here players resolve the "end of activation" Lightning Storm effects.
        setPendingLightningTail(false)

        // Now that LS is done, move into character turn if the activation had ended.
        if (activationEndedByCombo && !isCharacterTurn) {
            setIsCharacterTurn(true)
        }
    }
    
    const drawLabel =
        isDead ? 'Phase ended'
            : playerCountStr === '' ? 'Set Players'
                : pendingOpening ? '🗡️ Opening Resolved'
                    : isCharacterTurn ? 'Character turn in progress'
                        : '✋ ' + (endByTokens ? 'Gael staggered'
                            : activationEndedByCombo ? 'Activation ended'
                                : (stormQueued && !stormVisible) ? 'Draw Lightning Storm'
                                    : (stormVisible && stormNeedsBump) ? '⚡ Left Lightning Storm resolved'
                                        : drawDeck !== null ? `Draw from Deck ${drawDeck}`
                                            : `Draw from Deck ${engine.getInitialDeck(phase as CardPhase)}`)
    
    const drawClearLabel = 
        isDead
            ? (phase === 3 ? 'Gael defeated!' : '💥 Critical Opening resolved')
            : wasStaggered
                ? '💥 Critical Opening resolved'
                : lightningTailStep
                    ? '⚡ Right Lightning Storm resolved'
                    : isCharacterTurn
                        ? '🗑️ Clear - Character turn finished'
                        : 'Boss activation in progress'
    
    // Disable draw when there is nothing to draw:
    // - allowed if a queued storm needs to appear
    // - allowed if storm is visible and needs a bump
    // - allowed if there is a deck index to draw from
    const canDraw =
        pendingOpening || // always allow resolving an opening
        (
            !isCharacterTurn &&
            !(endByTokens || activationEndedByCombo || isDead) &&
            (
                (stormQueued && !stormVisible) ||
                (stormVisible && stormNeedsBump) ||
                (drawDeck !== null)
            )
        )

    
    // compute right padding so row extends to the storm overlay nicely
    const contentWidth = hand.length === 0 ? 0 : (hand.length - 1) * (cardWidth + GAP_BASE) + cardWidth
    
    const desiredPad =
        stormVisible
            ? Math.max(0, Math.ceil(stormX + cardWidth - contentWidth) - LEFT_PAD_BASE / 2) + RIGHT_GUTTER*2
            : RIGHT_GUTTER
    
    // --- predictive needsScroll (ignore padding for normal case; include it for storm) ---
    useEffect(() => {
        const el = cardsRowRef.current
        if (!el) return
        const available = el.clientWidth
        const need = stormVisible
            ? contentWidth + LEFT_PAD_BASE + desiredPad > available
            : contentWidth + LEFT_PAD_BASE > available
        setNeedsScroll(need)
    }, [hand.length, stormVisible, stormX, desiredPad])
    
    // --- final pad: drop it only when we need a scrollbar AND there is no storm ---
    const SCROLL_GUTTER_RIGHT = 16  // small visible padding when scrolling with no Storm

    const rightPad = needsScroll
        ? (stormVisible ? desiredPad : SCROLL_GUTTER_RIGHT)
        : desiredPad
    
    function handleTokenClick(i: number) {
        if (tokens === i + 1)  setTokens(0);
        else                   setTokens(Math.min(6, i + 1));
    }
    
    
    
    const [hoverRightEdge, setHoverRightEdge] = useState(false)
    useEffect(() => {
        function onMove(e: MouseEvent) {
            const threshold = window.innerWidth * 0.9
            setHoverRightEdge(e.clientX >= threshold)
        }

        window.addEventListener("mousemove", onMove)
        return () => window.removeEventListener("mousemove", onMove)
    }, [])
    const showDebugButton = hoverRightEdge || open
    
    
    function HorizontalCard({ order, alt, width, height }: {
            order: number
            alt: string
            width: number
            height: number
        }) {
        const ext = (order === 173 || order === 181) ? "png" : "webp"
        return (
            <div
                style={{
                    width: width,
                    height: height,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    overflow: 'hidden',
                    borderRadius: 8,
                    boxShadow: '0 4px 16px rgba(0,0,0,1)',
                }}
            >
                <img
                    src={`${import.meta.env.BASE_URL}cards/Gael_${order}.${ext}?v=${artVersion}`}
                    alt={alt}
                    style={{
                        width: height,
                        height: width,
                        transform: 'rotate(90deg)',
                        transformOrigin: 'center center',
                        objectFit: 'cover',
                        display: 'block',
                    }}
                />
            </div>
        )
    }
    
    
    
    
    return (
        <div className="layout" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div className="main" style={{ width: '100%' }}>
                
                {/* TOP BAR: Data (left) + Focus (middle) + Buttons (right) */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: SPACE_BETWEEN_DATA_CARD_AND_CARD_ROW }}>
                    
                    {/* Buttons on the left */}
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 16,
                            maxWidth: 315,
                        }}
                    >

                        <div style={{ display: 'flex', gap: 8 }}>
                            {[1, 2, 3].map(p => (
                                <button
                                    key={p}
                                    onClick={() => {
                                        setPhase(p)
                                        setHealth( prev => ({ ...prev, [p]: INITIAL_HEALTH[p] }))
                                    }}
                                    disabled={phase === p}
                                >
                                    Phase {p}
                                </button>
                            ))}
                        </div>
                        
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3, 1fr)',
                                gap: 8,
                                alignItems: 'end',
                                width: '100%',
                                marginTop: -10,
                            }}
                        >
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                <label htmlFor="playerCount" style={{ fontSize: 14, opacity: 1 }}>Players</label>
                                <select
                                    id="playerCount"
                                    value={playerCountStr}
                                    onChange={e => setPlayerCountStr(e.target.value)}
                                    style={{ padding: '0.6em 0.8em' }}
                                >
                                    <option value="">{/* empty */}</option>
                                    <option value="1">1</option>
                                    <option value="2">2</option>
                                    <option value="3">3</option>
                                    <option value="4">4</option>
                                </select>
                            </div>
                        </div>
                        
                        <div></div>
                        
                        
                        <div
                            style={{
                                width: '100%',
                                display: 'flex',
                                gap: phase === 3 && deck9Available ? 8 : 0, // 8px space between the two
                            }}
                        >
                            <button
                                onClick={handleDraw}
                                disabled={!canDraw || !playerCountStr}
                                className="main-action-btn"
                                style={{
                                    flex: phase === 3 && deck9Available ? '1 1 0' : '1 1 100%',
                                }}
                            >
                                {drawLabel}
                            </button>
                            
                            {phase === 3 && deck9Available && (
                                <button
                                    onClick={drawDeck9Card}
                                    className="main-action-btn"
                                    disabled={!canDraw || !playerCountStr}
                                    style={{ flex: '1 1 0' }}
                                >
                                    💥 Draw Deck 9
                                </button>
                            )}
                        </div>




                        
                        
                        
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gridTemplateRows: 'auto auto',
                                alignItems: 'center',
                                width: '100%',
                                marginLeft: -5,
                            }}
                        >
                            {/* Left column, row 1: HP */}
                            <div style={{ gridColumn: 1, gridRow: 1, textAlign: 'center' }}>
                                <div style={{ fontWeight: 'bold', fontSize: 35, }}>
                                    {health[phase]} HP
                                </div>
                            </div>
                            
                            {/* Left column, row 2: +/- */}
                            <div
                                style={{
                                    gridColumn: 1,
                                    gridRow: 2,
                                    display: 'flex',
                                    gap: 6,
                                    justifyContent: 'center',
                                }}
                            >
                                <button onClick={(e) => adjustHealth(e.shiftKey ? -5 : -1)} title="-1 (Shift: -5)">-1</button>
                                <button onClick={(e) => adjustHealth(e.shiftKey ? +5 : +1)} title="+1 (Shift: +5)">+1</button>
                            </div>

                            {/* Left column, row 3: -5 / +5 */}
                            <div
                                style={{
                                    gridColumn: 1,
                                    gridRow: 3,
                                    display: 'flex',
                                    gap: 6,
                                    justifyContent: 'center',
                                    paddingTop: 5,
                                }}
                            >
                                <button onClick={(e) => adjustHealth(e.shiftKey ? -20 : -5)} title="-5 (Shift: -20)">-5</button>
                                <button onClick={(e) => adjustHealth(e.shiftKey ? +20 : +5)} title="+5 (Shift: +20)">+5</button>
                            </div>
                            
                            
                            <div style={{ gridColumn: 2, gridRow: '1 / span 3' }}>
                                <div
                                    style={{
                                        background: '#f7f7f9',
                                        border: '1px solid #ddd',
                                        borderRadius: 8,
                                        padding: 10,
                                        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                                        paddingBottom: 12,   // extra space inside the box (optional)
                                        marginBottom: -15,    // extra space below the box (outside)
                                        marginLeft: -5,    // extra space below the box (outside)
                                        minWidth: (3 * 44) + (2 * 6),
                                        minHeight: 140
                                    }}
                                >
                                <div style={{ gridColumn: 2, gridRow: 1, textAlign: 'center' }}>
                                    <div style={{ fontSize: 16, fontStyle: '', fontWeight: 'bold', opacity: 0.8 }}>
                                        Stagger threshold
                                    </div>
                                </div>
                                <hr style={{ opacity: 0.3 }}></hr>
                                {/* Right column: tokens, 2 rows × 3 */}
                                <div
                                    style={{
                                        gridColumn: 2,
                                        gridRow: '2 / span 4',
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(3, 1fr)',
                                        gap: 6,
                                        marginTop: 10,
                                    }}
                                >
                                    {Array.from({ length: playerCount + 2 }).map((_, i) => {
                                        const previewCount = hoverToken != null ? hoverToken + 1 : tokens   // hover fills left
                                        const highlighted = i < previewCount                                  // visual state
                                        const pressed     = i < tokens                                         // ARIA state

                                        return (
                                            <button
                                            key={i}
                                            onClick={() => handleTokenClick(i)}
                                            onMouseEnter={() => setHoverToken(i)}
                                            onMouseLeave={() => setHoverToken(null)}
                                            onFocus={() => setHoverToken(i)}          // keyboard hover
                                            onBlur={() => setHoverToken(null)}
                                            aria-pressed={pressed}
                                            title={`Token ${i + 1}`}
                                            style={{
                                                width: 44,
                                                height: 44,
                                                padding: 0,
                                                border: highlighted ? '1px solid #a0a0a0' : '1px solid transparent',
                                                borderRadius: 999,
                                                background: '#e8e8e8',
                                                boxSizing: 'border-box',
                                                display: 'flex',
                                                justifyContent: 'center',
                                                cursor: 'pointer',
                                            }}
                                            >
                                            <img
                                                src={`${import.meta.env.BASE_URL}Stagger.png?v=${artVersion}`}
                                                alt=""
                                                draggable={false}
                                                style={{
                                                    width: '100%',
                                                    height: '100%',
                                                    objectFit: 'contain',
                                                    border: pressed ? 'none' : 'grayscale(100%) brightness(0.75)',
                                                    opacity: pressed ? 1 : highlighted ? 0.6 : 0.5,
                                                    display: 'block',
                                                    pointerEvents: 'none',
                                                    userSelect: 'none',
                                                }}
                                            />
                                            </button>
                                        )
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                            <div></div>
                        
                        <button
                            onClick={
                                isDead
                                    ? nextPhase
                                    : lightningTailStep
                                        ? resolveLightningTail
                                        : clearAll
                            }
                            disabled={!(isDead || wasStaggered || isCharacterTurn || lightningTailStep)}
                            className={wasStaggered ? 'btn-flash main-action-btn' : 'main-action-btn'}
                        >
                            {drawClearLabel}
                        </button>
                    </div>
                    
                        <div></div>
                    
                    {/* Data card */}
                    <img
                        src={`${import.meta.env.BASE_URL}cards/Gael_${getDataOrder(`phase${phase}_DataCard`)}.webp?v=${artVersion}`}
                        alt={`Phase ${phase} Data Card`}
                        width={cardWidth}
                        height={cardHeight}
                        style={{
                            borderRadius: 8,
                            boxShadow: '0 4px 16px rgba(0,0,0,1)',
                            objectFit: 'cover',
                            marginLeft: 15
                        }}
                    />
                    
                        <div></div>
                        <div></div>
                    
                    {/* Focus Tokens */}
                    <HorizontalCard
                        order={getDataOrder('focusTokens')}
                        alt="Focus Tokens"
                        width={focusWidth * 1.4}
                        height={focusHeight * 1.4}
                    />
                    
                    {/* Reference Card */}
                    <HorizontalCard
                        order={getDataOrder('referenceCard')}
                        alt="Reference Card"
                        width={focusWidth * 1.4}
                        height={focusHeight * 1.4}
                    />
                </div>
                
                {/* CARD LAYOUT — tightened top padding */}
                <div
                    className="card cards-row"
                    style={{
                        height: cardHeight,
                        minHeight: cardHeight,
                        paddingLeft: LEFT_PAD_BASE,
                        paddingRight: rightPad,
                        paddingTop: ROW_TOP_PAD,
                        paddingBottom: needsScroll ? ROW_TOP_PAD * 2 : ROW_TOP_PAD,
                        gap: `${GAP_BASE}px`,
                        overflowX: needsScroll ? 'auto' : 'hidden',
                        position: 'relative'
                    }}
                    ref={cardsRowRef}
                >
                    {hand.map((c, i) => (
                        <div
                            key={`${c.id}-${i}`}
                            className="card-item"
                            style={{ zIndex: 1000 - i }}
                        >
                            <CardView card={c} width={cardWidth} height={cardHeight} 
                            artVersion={artVersion}/>
                        </div>
                    ))}
                    
                    {stormVisible && stormCard && (
                        <div
                            className="storm-overlay"
                            style={{
                                width: cardWidth,
                                height: cardHeight,
                                transform: `translateX(${stormX}px)`,
                                zIndex: 1,
                                left: LEFT_PAD_BASE,
                                top: ROW_TOP_PAD
                            }}
                        >
                            <CardView
                                card={stormCard}
                                width={cardWidth}
                                height={cardHeight}
                                artVersion={artVersion}
                            />
                        </div>
                    )}
                </div>
            </div>
            
            <div 
                className="debug-panel"
                style={{
                    opacity: showDebugButton ? 1 : 0,
                    pointerEvents: showDebugButton ? "auto" : "none",
                    transition: "opacity 0.2s"
                }}
            >
                <details open={open} onToggle={e => setOpen(e.currentTarget.open)}>
                    <summary className="debug-summary">Debug Panel</summary>
                    <section
                        className="debug-section"
                        style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}
                    >
                        {[1, 2, 3].map(p => {
                            const decks = engine.debugState(p as CardPhase)
                            return (
                                <div key={p} style={{ display: 'flex', flexDirection: 'column' }}>
                                    <div className="debug-col">
                                        <div className="deck-title">Phase {p}</div>
                                        {decks.map(deckObj => {
                                            const nextIndex = deckObj.cards[0]?.nextIndex ?? 0
                                            return (
                                                <div key={deckObj.deck} className="deck-block">
                                                    <div className="deck-heading">Deck {deckObj.deck}</div>
                                                    <div className="deck-list">
                                                        {deckObj.cards.map((c, idx) => {
                                                            const color = c.index < nextIndex ? '#888' : '#000'
                                                            const isNext = c.index === nextIndex
                                                            const fontStyle = isNext ? 'italic' : 'normal'
                                                            const fontWeight = isNext ? 'bold' : 'normal'
                                                            return (
                                                                <div
                                                                    key={idx}
                                                                    className="deck-entry"
                                                                    style={{ fontStyle, fontWeight, color }}
                                                                >
                                                                    {c.id}
                                                                </div>
                                                            )
                                                        })}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>

                                    {/* buttons only for column 2, stacked directly below */}
                                    {p === 2 && (
                                        <div
                                            style={{
                                                marginTop: 12,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: 8,
                                            }}
                                        >
                                            <button onClick={shuffleDecks} className="button" style={{ width: '100%' }}>
                                                Refresh decks
                                            </button>
                                            <button onClick={() => setArtVersion(v => v + 1)} className="button" style={{ width: '100%' }}>
                                                Reload card images
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </section>

                </details>
            </div>
        </div>
    )
}