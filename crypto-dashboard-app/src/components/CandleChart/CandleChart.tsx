import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import type { Candle } from "../../types/crypto";

interface Props {
  candles: Candle[];
}

//CandleChart Component
//Displays closing price of candles

function CandleChart({ candles }: Props) {
  //Convert candle data into chart format
  const chartData = candles.map((c) => ({
    time: new Date(c.timestamp).toLocaleTimeString(),
    close: c.close,
  }));

  return (
    <div style={{ width: "100%", height: 350, outline: "none" }}>
      <ResponsiveContainer>
        <LineChart data={chartData} margin={{ top: 10, right: 20, left: 30, bottom: 10 }} >
          {/* Chart Grid */}
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          {/* Time Axis */}
          <XAxis dataKey="time" stroke="#94a3b8" />
          {/* Price Axis */}
          <YAxis width={70} stroke="#94a3b8" />
          {/* Tooltip on hover */}
          <Tooltip  cursor={{stroke: '#1a3356',}}contentStyle={{backgroundColor: '#334155',
          borderColor: '#334155',
            }} />
          {/* Price Line */}
          <Line type="monotone" dataKey="close" stroke="#22c55e" strokeWidth={2} dot={false}/>
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default CandleChart;
