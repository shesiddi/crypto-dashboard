// A single candle data point
export interface Candle {
  timestamp: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

// Individual orderbook entry
export interface OrderBookEntry {
  price: number
  quantity: number
}

// Full orderbook structure
export interface OrderBook {
  bids: OrderBookEntry[]
  asks: OrderBookEntry[]
}

// WebSocket message format
export interface WSMessage {
  type:
    | "initial_candles"
    | "initial_orderbook"
    | "candle_update"
    | "orderbook_update"
    | "error"

  pair: string
  data: unknown
}