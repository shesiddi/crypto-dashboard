import { useState, useEffect, useCallback } from "react";
import { useCrypto } from "./context/CryptoContext";
import { fetchCandles, fetchOrderBook } from "./services/api";
import { useWebSocket } from "./hooks/useWebSocket";
import type { WSMessage, Candle, OrderBook } from "./types/crypto";
import type { CSSProperties } from "react";

// UI components
import CandleChart from "./components/CandleChart/CandleChart";
import OrderBookComp from "./components/OrderBook/OrderBookComp";

function App() {
  // Global crypto state from context
  const {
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
  } = useCrypto();

  // loading state
  const [loading, setLoading] = useState(false);
  /**
   * Get latest price from the last candle
   * Used to display live price above the chart
   */

  const latestPrice = candles[candles.length - 1]?.close;
  //Track previous price to determine price movement

  const previousPrice = candles[candles.length - 2]?.close;
  const priceDirection =
    latestPrice && previousPrice
      ? latestPrice > previousPrice
        ? "up"
        : latestPrice < previousPrice
          ? "down"
          : "same"
      : "same";

  // Set color based on price movement
  const priceColor =
    priceDirection === "up"
      ? "#22c55e"
      : priceDirection === "down"
        ? "#ef4444"
        : "#e5e7eb";

  const priceArrow =
    priceDirection === "up" ? "▲" : priceDirection === "down" ? "▼" : "";

  // Fetch initial historical data whenever the pair changes
  useEffect(() => {
    async function loadInitialData() {
      try {
        setLoading(true);

        //Check if candle data already cached
        if (candleCache[pair]) {
          setCandles(candleCache[pair]);
        } else {
          const candleData = await fetchCandles(pair);
          setCandles(candleData);

          //Store candles in cache
          setCandleCache((prev) => ({
            ...prev,
            [pair]: candleData,
          }));
        }

        // Orderbook should always be fresh, so we fetch it without caching
        const orderBookData = await fetchOrderBook(pair);
        setOrderBook(orderBookData);
      } catch (error) {
        console.error("Failed loading data", error);
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, [candleCache, pair, setCandleCache, setCandles, setOrderBook]);

  // Handle messages coming from the WebSocket
 
  const handleSocketMessage = useCallback(
    (message: WSMessage) => {

      // Filter websocket messages based on selected stream
      if (stream === "candles" && message.type !== "candle_update") {
        return;
      }

      if (stream === "orderbook" && message.type !== "orderbook_update") {
        return;
      }

      switch (message.type) {
        // Candle update
        case "candle_update":
          setCandles((prev: Candle[]) => {
            const candle = message.data as Candle;
            const last = prev[prev.length - 1];

            // If no previous candles exist
            if (!last) return [candle];

            // If timestamp matches → update current candle
            if (last.timestamp === candle.timestamp) {
              return [...prev.slice(0, -1), candle];
            }

            // If timestamp is new → append new candle
            return [...prev, candle];
          });

          break;

        // Orderbook update
        case "orderbook_update":
          setOrderBook(message.data as OrderBook);
          break;
      }
    },
    [stream, setCandles, setOrderBook],
  );

   // Start websocket connection
  const { status } = useWebSocket(pair, stream, handleSocketMessage)

  return (
   
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>Crypto Dashboard</h1>
          {/* WebSocket status indicator */}
           <div style={styles.statusContainer}>
              {status === "connecting" && (
                <>
                  Connecting to market data...
                </>
              )}
              {status === "connected" && (
                <>
                  <span style={styles.greenDot}></span>
                  Live market data
                </>
              )}
              {status === "reconnecting" && (
                <div style={styles.connectionWarning}>
                  <span style={styles.redDot}></span>
                  Reconnecting to market data...
                </div>
              )}

          </div>
          <div style={styles.controls}>
            <label>Pair</label>
            <select
              style={styles.select}
              value={pair}
              onChange={(e) => setPair(e.target.value)}>
              <option>BTC-USDT</option>
              <option>ETH-USDT</option>
              <option>XRP-USDT</option>
            </select>

            <label>Stream</label>
            <select
              style={styles.select}
              value={stream}
              onChange={(e) => setStream(e.target.value)}>
              <option value="all">All</option>
              <option value="candles">Candles</option>
              <option value="orderbook">Orderbook</option>
            </select>
          </div>

          <div className="dashboard" style={styles.dashboard}>
            {(stream === "all" || stream === "candles") && (
              <div style={styles.panel}>
                <h2 style={styles.sectionTitle}>Candles</h2>
                {/* Live price display */}
                <div style={styles.priceBox}>
                  <div style={styles.pairLabel}>{pair}</div>
                  <div style={{ ...styles.price, color: priceColor }}>
                    ${latestPrice?.toFixed(2)} {priceArrow}
                  </div>
                </div>
                {loading ? (
                  <div style={{ height: 300, opacity: 0.4 }}>
                    Loading chart...
                  </div>
                ) : (
                  <CandleChart candles={candles} />
                )}
              </div>
            )}
            {(stream === "all" || stream === "orderbook") && (
              <div style={styles.panel}>
                <h2 style={styles.sectionTitle}>Order Book</h2>
                <OrderBookComp orderBook={orderBook} />
              </div>
            )}
          </div>
      </div>
    </div>
   
  );
}

export default App;

/*Styles for layout*/

const styles: Record<string, CSSProperties> = {
  page: {
    background: "#0f172a",
    minHeight: "100vh",
    padding: "30px",
    color: "#e5e7eb",
    fontFamily: "system-ui",
    width: "100%",
    boxSizing: "border-box",
    overflowX: "hidden",
  },

  container: {
    width: "100%",
    maxWidth: "1200px",
  },
  statusContainer:{
    display:"flex",
    alignItems:"center",
    gap:"8px",
    fontSize:"14px",
    marginBottom:"16px",
    transition:"opacity 0.3s ease"
  },
  title: {
    fontSize: "42px",
    marginBottom: "40px",
    background: "linear-gradient(90deg,#facc15,#fde68a)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },

  controls: {
    display: "flex",
    gap: "12px",
    marginBottom: "24px",
    alignItems: "center",
  },

  dashboard: {
    display: "flex",
    gap: "24px",
    width: "100%",
    alignItems: "stretch",
  },

  panel: {
    flex: "1 1 50%",
    background: "#1e293b",
    padding: "20px",
    borderRadius: "8px",
    border: "1px solid #334155",
    boxSizing: "border-box",
  },

  sectionTitle: {
    marginBottom: "12px",
  },

  select: {
    background: "#1e293b",
    color: "#e5e7eb",
    border: "1px solid #334155",
    padding: "6px 10px",
    borderRadius: "6px",
    fontSize: "14px",
  },
  priceBox: {
    marginBottom: "12px",
  },

  pairLabel: {
    fontSize: "14px",
    color: "#94a3b8",
  },

  price: {
    fontSize: "28px",
    fontWeight: "bold",
    transition: "color 0.25s ease",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  connectionStatus:{
    display:"flex",
    alignItems:"center",
    gap:"8px",
    fontSize:"14px",
    marginBottom:"16px",
    color:"#94a3b8"
  },
  connectionWarning:{
    display:"flex",
    alignItems:"center",
    gap:"8px",
    fontSize:"14px",
    marginBottom:"16px",
    padding:"8px 12px",
    borderRadius:"6px",
    background:"#7f1d1d",
    color:"#fecaca",
    border:"1px solid #ef4444"
  },
  greenDot:{
    width:"10px",
    height:"10px",
    borderRadius:"50%",
    background:"#22c55e",
    animation:"pulse 1.5s infinite"
  },
  redDot:{
    width:"10px",
    height:"10px",
    borderRadius:"50%",
    background:"#ef4444"
  },
};
