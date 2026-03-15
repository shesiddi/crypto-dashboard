import { createContext, useContext, useState } from "react";
import type { Candle, OrderBook } from "../types/crypto";

interface CryptoContextType {
  pair: string;
  setPair: (pair: string) => void;

  stream: string;
  setStream: (stream: string) => void;

  candles: Candle[];
  setCandles: React.Dispatch<React.SetStateAction<Candle[]>>;

  orderBook: OrderBook | null;
  setOrderBook: React.Dispatch<React.SetStateAction<OrderBook | null>>;

  candleCache: Record<string, Candle[]>;
  setCandleCache: React.Dispatch<
    React.SetStateAction<Record<string, Candle[]>>
  >;
}

const CryptoContext = createContext<CryptoContextType | null>(null);

export function CryptoProvider({ children }: { children: React.ReactNode }) {
  const [pair, setPair] = useState("BTC-USDT");
  const [stream, setStream] = useState("all");

  const [candles, setCandles] = useState<Candle[]>([]);
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);

  const [candleCache, setCandleCache] = useState<Record<string, Candle[]>>({});

  return (
    <CryptoContext.Provider
      value={{
        pair,
        setPair,
        stream,
        setStream,
        candles,
        setCandles,
        orderBook,
        setOrderBook,
        candleCache,
        setCandleCache,
      }}
    >
      {children}
    </CryptoContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCrypto() {
  const context = useContext(CryptoContext);

  if (!context) {
    throw new Error("useCrypto must be used within CryptoProvider");
  }

  return context;
}
