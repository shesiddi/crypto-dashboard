import type { Candle, OrderBook } from "../types/crypto"

const BASE_URL = "http://localhost:3001"

// Fetch historical candles
export async function fetchCandles(pair: string): Promise<Candle[]> {
  const res = await fetch(`${BASE_URL}/api/candles/${pair}`)
  if (!res.ok) {
    throw new Error("Failed to fetch candles")
  }
  return res.json()
}

// Fetch orderbook
export async function fetchOrderBook(pair: string): Promise<OrderBook> {
  const res = await fetch(`${BASE_URL}/api/orderbook/${pair}`)
  if (!res.ok) {
    throw new Error("Failed to fetch orderbook")
  }
  return res.json()
}