import type { OrderBook as OrderBookType } from "../../types/crypto";
import { useMemo } from "react";
import type { CSSProperties } from "react";

interface Props {
  orderBook: OrderBookType | null;
}

function OrderBookComp({ orderBook }: Props) {

  // Fallback arrays if orderbook not ready
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const bids = orderBook?.bids ?? [];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const asks = orderBook?.asks ?? [];

  // Calculate cumulative totals for bids
  const bidsWithTotal = useMemo(() => {
    let total = 0;
    return bids.map((o) => {
      total += o.quantity;
      return { ...o, total };
    });
  }, [bids]);

  //Calculate cumulative totals for asks

  const asksWithTotal = useMemo(() => {
    let total = 0;
    return asks.map((o) => {
      total += o.quantity;
      return { ...o, total };
    });
  }, [asks]);

  //Calculate mid market price

  const bestBid = bids[0]?.price ?? 0;
  const bestAsk = asks[0]?.price ?? 0;

  const mid = ((bestBid + bestAsk) / 2).toFixed(2);

  if (!orderBook) return <p>Loading...</p>;

  return (
    <div style={styles.container}>

      {/* Column headers */}
      <div style={styles.tableHeader}>
        <span>Price</span>
        <span>Amount</span>
        <span>Total</span>
      </div>

      {/* Asks */}
      {asksWithTotal.map((o, i) => (
        <div key={i} style={{...styles.ask,...styles.row, color: "#ef4444"}}>
          <span>{o.price.toFixed(2)}</span>
          <span>{o.quantity.toFixed(4)}</span>
          <span>{o.total.toFixed(4)}</span>
        </div>
      ))}

      {/* Mid price */}
      <div style={styles.mid}>Mid Price {mid}</div>

      {/* Bids */}
      {bidsWithTotal.map((o, i) => (
        <div key={i} style={{...styles.bid,...styles.row, color: "#22c55e"}}>
          <span>{o.price.toFixed(2)}</span>
          <span>{o.quantity.toFixed(4)}</span>
          <span>{o.total.toFixed(4)}</span>
        </div>
      ))}
    </div>
  );
}

export default OrderBookComp;

const styles: Record<string, CSSProperties> = {
  container: {
    // width: "100%",
     border: "1px solid #334155",
     padding: "10px",
     maxHeight: "420px",
     overflowY: "auto" as const,
     scrollbarWidth: "thin",
     position: "relative" as const
  },
  row:{
    display:"grid",
    gridTemplateColumns:"1fr 1fr 1fr",
    padding:"4px 0",
    fontSize:"14px"
  },
  // header: {
  //   display: "grid",
  //   gridTemplateColumns: "120px 120px 120px",
  //   fontWeight: "bold",
  //   marginBottom: 10,
  // },
  tableHeader:{
    display:"grid",
    gridTemplateColumns:"1fr 1fr 1fr",
    fontWeight:"bold",
    paddingBottom:"8px",
    marginBottom:"8px",
    position:"sticky" as const,
    top:0,
    background:"#1e293b",
    zIndex:10,
    borderBottom:"1px solid #334155"
},
  ask: {
    display: "grid",
    gridTemplateColumns: "120px 120px 120px",
    color: "#ef4444",
    padding: "4px 0",
  },
  bid: {
    display: "grid",
    gridTemplateColumns: "120px 120px 120px",
    color: "#22c55e",
    padding: "4px 0",
  },
  mid: {
    textAlign: "center" as const,
    padding: "8px",
    borderTop: "1px solid #334155",
    borderBottom: "1px solid #334155",
    margin: "10px 0",
    fontWeight: "bold",
  },
};
