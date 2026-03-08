export type Role = "single" | "starter" | "chain" | "finisher"
export type DeckId = 1|2|3|4|5|6|7|8|9|10|11|12|13
export type NextDeckId = 0|1|2|3|4|5|6|7|8|9|10|11|12
export type CardPhase = 1|2|3|0

export type CardMeta = {
    phase: CardPhase   // Which phase the card is used in - 1, 2, 3, or 2 and 3 (0)
    deck?: DeckId
    nextDeck?: NextDeckId
    id: string
    opening?: boolean
    specialEffect?: 'deadlyImpulse' | 'sinisterPrelude' | 'soulboundPursuit' | 'lightningStorm'
    removeStaggerAfter?: 1|2|3
    removeStaggerBefore?: 1|2|3
    order: number
}


export const getDataOrder = (id: string) =>
  DATA_CARDS.find(c => c.id === id)?.order ?? (() => { throw new Error(`Missing data card: ${id}`) })()

export const DATA_CARDS: CardMeta[] = [
    { phase: 1,  id: 'phase1_DataCard',  order: 1 },
    { phase: 2,  id: 'phase2_DataCard',  order: 57 },
    { phase: 3,  id: 'phase3_DataCard',  order: 119 },
    { phase: 0,  id: 'focusTokens',      order: 173 },
    { phase: 0,  id: 'referenceCard',    order: 181 },
    { phase: 0,  id: 'staggerTokens',    order: 189 },
]

let order = 3
const nextOrder = (reset?: number) => {
    if (typeof reset === 'number')  order = reset
    const v = order
    order += 2
    return v
}

export const CARDS: CardMeta[] = [
    { phase: 1,  deck: 1,                  id: '1_DelayedSweep',           order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 1,                  id: '2_PredatorsCleave',        order: nextOrder(),    },
    { phase: 1,  deck: 1,                  id: '3_SweepingBlades',         order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 1,                  id: '4_CrescentLeap',           order: nextOrder(),    },
    { phase: 1,  deck: 1,                  id: '5_DashingImpalement',      order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 1,                  id: '6_PlungingFury',           order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 1,   nextDeck: 1,   id: '10_SwiftCut',              order: nextOrder(),  removeStaggerBefore: 1  },
    { phase: 1,  deck: 1,   nextDeck: 1,   id: '11_TwistingReprisal',      order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 1,   nextDeck: 2,   id: '12_FlankingManeuver',      order: nextOrder(),    },
    { phase: 1,  deck: 1,   nextDeck: 2,   id: '13_LeapingStrike',         order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 1,   nextDeck: 2,   id: '14_DownwardStrike',        order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 1,   nextDeck: 3,   id: '15_FlankingAssault',       order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 1,   nextDeck: 3,   id: '16_ImpalingFrenzy',        order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 1,   nextDeck: 4,   id: '17_OminourRoar',           order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 1,   nextDeck: 4,   id: '18_OminourRoar',           order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 1,   nextDeck: 4,   id: '19_DeadlyImpulse',         order: nextOrder(),  specialEffect: 'deadlyImpulse'    },
    
    { phase: 1,  deck: 2,   nextDeck: 3,   id: '1_ConsecutiveStrike',      order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 2,   nextDeck: 3,   id: '2_QuickStab',              order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 2,                  id: '3_DashingImpalement',      order: nextOrder(),  opening: true,  },
    
    { phase: 1,  deck: 3,                  id: '1_PlungingFury',           order: nextOrder(),    },
    { phase: 1,  deck: 3,                  id: '2_FeigningAssault',        order: nextOrder(),    },
    { phase: 1,  deck: 3,                  id: '3_MomentaryRespite',       order: nextOrder(),    },
    
    { phase: 1,  deck: 4,   nextDeck: 3,   id: '1_SinisterPrelude',        order: nextOrder(),  opening: true,  specialEffect: 'sinisterPrelude'  },
    { phase: 1,  deck: 4,   nextDeck: 4,   id: '2_BlazingFury',            order: nextOrder(),  opening: true,  },
    { phase: 1,  deck: 4,   nextDeck: 4,   id: '3_BlazingFury',            order: nextOrder(),    },
    { phase: 1,  deck: 4,   nextDeck: 4,   id: '4_BlazingFury',            order: nextOrder(),    },
    { phase: 1,  deck: 4,   nextDeck: 4,   id: '5_BlazingFury',            order: nextOrder(),    },
    
    
    { phase: 2,  deck: 5,                  id: '1_CrossbowVolley',         order: nextOrder(DATA_CARDS[1].order + 2),  opening: true,  },
    { phase: 2,  deck: 5,                  id: '2_CrossbowVolley',         order: nextOrder(),  opening: true,  },
    { phase: 0,  deck: 5,   nextDeck: 5,   id: '3_RightwardSweep',         order: nextOrder(),    },
    { phase: 0,  deck: 5,   nextDeck: 5,   id: '4_LeftwardSweep',          order: nextOrder(),  opening: true,  },
    { phase: 2,  deck: 5,   nextDeck: 5,   id: '7_TwistingReprisal',       order: nextOrder(),    },
    { phase: 2,  deck: 5,   nextDeck: 7,   id: '8_WayOfWhiteCorona',       order: nextOrder(),  opening: true,  },
    { phase: 2,  deck: 5,   nextDeck: 7,   id: '9_WayOfWhiteCorona',       order: nextOrder(),  opening: true,  },
    { phase: 2,  deck: 5,   nextDeck: 8,   id: '10_SteadyAdvance',         order: nextOrder(),  opening: true,  removeStaggerAfter: 1  },
    { phase: 2,  deck: 5,   nextDeck: 7,   id: '11_ChargingAdvance',       order: nextOrder(),  opening: true,  removeStaggerBefore: 1  },
    { phase: 0,  deck: 5,   nextDeck: 8,   id: '12_ChargingAdvance',       order: nextOrder(),  opening: true,  removeStaggerBefore: 1  },
    { phase: 0,  deck: 5,   nextDeck: 8,   id: '13_SummonSign',            order: nextOrder(),  opening: true,  removeStaggerAfter: 1  },
    { phase: 0,  deck: 5,   nextDeck: 8,   id: '14_SummonSign',            order: nextOrder(),  opening: true,  removeStaggerAfter: 1  },
    { phase: 0,  deck: 5,   nextDeck: 6,   id: '15_PreciseStab',           order: nextOrder(),    },
    { phase: 0,  deck: 5,   nextDeck: 6,   id: '16_GroundStrike',          order: nextOrder(),    },
    { phase: 0,  deck: 5,   nextDeck: 6,   id: '17_RunningGroundStrike',   order: nextOrder(),    },
    { phase: 3,  deck: 5,   nextDeck: 9,   id: '18_DwindlingComposure',    order: nextOrder(),  opening: true,  removeStaggerBefore: 1  },
    { phase: 3,  deck: 5,   nextDeck: 9,   id: '19_DwindlingComposure',    order: nextOrder(),  opening: true,  removeStaggerBefore: 1  },
    { phase: 3,  deck: 5,   nextDeck: 9,   id: '20_SoulboundPursuit',      order: nextOrder(),  opening: true,  specialEffect: 'soulboundPursuit'  },
    
    { phase: 2,  deck: 6,                  id: '1_MomentaryRespite',       order: nextOrder(),    },
    { phase: 0,  deck: 6,                  id: '2_UpwardSlashes',          order: nextOrder(),  opening: true,  },
    { phase: 0,  deck: 6,                  id: '3_UpwardSlash',            order: nextOrder(),  opening: true,  },
    { phase: 0,  deck: 6,   nextDeck: 6,   id: '4_SavageVortex',           order: nextOrder(),  opening: true,  },
    { phase: 3,  deck: 6,   nextDeck: 11,  id: '5_LingeringApprehension',  order: nextOrder(),    },
    { phase: 3,  deck: 6,   nextDeck: 11,  id: '6_LingeringApprehension',  order: nextOrder(),    },
    { phase: 3,  deck: 6,   nextDeck: 12,  id: '7_LingeringApprehension',  order: nextOrder(),    },
    
    { phase: 2,  deck: 7,                  id: '1_CrossbowVolley',         order: nextOrder(),  opening: true,  },
    { phase: 2,  deck: 7,                  id: '2_CrossbowVolley',         order: nextOrder(),  opening: true,  },
    { phase: 2,  deck: 7,   nextDeck: 8,   id: '3_LingeringApprehension',  order: nextOrder(),    },
    
    { phase: 0,  deck: 8,   nextDeck: 10,  id: '1_SpiralDevastation',      order: nextOrder(),    },
    { phase: 0,  deck: 8,   nextDeck: 10,  id: '2_PhantomStrike',          order: nextOrder(),    },
    
    
    { phase: 3,  deck: 9,   nextDeck: 9,   id: '1_FracturedSurge',         order: nextOrder(DATA_CARDS[2].order + 2),  opening: true,  removeStaggerBefore: 1  },
    { phase: 3,  deck: 9,   nextDeck: 9,   id: '2_SoulEruption',           order: nextOrder(),  opening: true,  specialEffect: 'lightningStorm'  },
    { phase: 3,  deck: 9,   nextDeck: 9,   id: '3_TwistedFlight',          order: nextOrder(),  removeStaggerBefore: 1    },
    { phase: 3,  deck: 9,                  id: '4_SkywardCleave',          order: nextOrder(),  opening: true,  },
             
    { phase: 3,  deck: 10,  nextDeck: 10,  id: '1_SoulBarrage',            order: nextOrder(),  opening: true,  specialEffect: 'lightningStorm'  },
    { phase: 3,  deck: 10,  nextDeck: 10,  id: '2_SoulstormDescent',       order: nextOrder(),  opening: true,  },
    { phase: 3,  deck: 10,  nextDeck: 10,  id: '3_EvadingManeuver',        order: nextOrder(),  removeStaggerBefore: 1    },
    { phase: 3,  deck: 10,                 id: '4_DashingSmite',           order: nextOrder(),  opening: true,  },
    
    { phase: 3,  deck: 11,  nextDeck: 11,  id: '1_AerialCrossbowVolley',   order: nextOrder(),  opening: true,  },
    { phase: 3,  deck: 11,  nextDeck: 12,  id: '2_DescendingBlow',         order: nextOrder(),  opening: true,  },
    
    { phase: 3,  deck: 12,  nextDeck: 12,  id: '1_LastAscent',             order: nextOrder(),  opening: true,  removeStaggerBefore: 1  },
    { phase: 3,  deck: 12,                 id: '2_TerminalSpin',           order: nextOrder(),  opening: true,  },
    
    { phase: 3,  deck: 13,                 id: '1_LightningStorm',         order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '2_LightningStorm',         order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '3_LightningStorm',         order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '4_LightningStorm',         order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '5_LightningStorm',         order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '6_LightningStorm',         order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '7_LightningStorm',         order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '8_LightningStorm',         order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '9_LightningStorm',         order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '10_LightningStorm',        order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '11_LightningStorm',        order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '12_LightningStorm',        order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '13_LightningStorm',        order: nextOrder(),    },
    { phase: 3,  deck: 13,                 id: '14_LightningStorm',        order: nextOrder(),    },
]