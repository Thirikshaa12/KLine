import React, { useEffect, useRef } from "react";
import { KLineChartPro } from "@klinecharts/pro";
import "@klinecharts/pro/dist/klinecharts-pro.css";

export default function KLine() {
  const chartRef = useRef(null);

  useEffect(() => {
    const chart = new KLineChartPro({
      container: chartRef.current,
      symbol: { ticker: "BTCUSDT", exchange: "Binance", market: "crypto" },
      period: { span: 1, type: "day" },
      locale:"en",

      datafeed: {
        getHistoryKLineData: async () => {
          const res = await fetch(
            "https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=200"
          );
          const raw = await res.json();
          const bars = raw.map(d => ({
            timestamp: d[0],
            open: parseFloat(d[1]),
            high: parseFloat(d[2]),
            low: parseFloat(d[3]),
            close: parseFloat(d[4]),
            volume: parseFloat(d[5]),
          }));
          return { data: bars, more: false };
        },

        // correct way for real-time update
        subscribe: ({ callback }) => {
          const id = setInterval(() => {
            const now = Date.now();
            const close = 30000 + Math.random() * 500;
            callback({
              timestamp: now,
              open: close - 50,
              high: close + 50,
              low: close - 100,
              close: close,
              volume: Math.floor(Math.random() * 10000),
            });
          }, 5000);
          return id;
        },

        unsubscribe: (id) => clearInterval(id),
      },
    });

    // Indicators in KLineChartPro are usually added via the GUI or initial options
    // You can enable them via the chart's default indicator settings in config if needed

    return () => chart.destroy?.();
  }, []);

  return <div ref={chartRef} style={{ width: "100%", height: "600px" }} />;
}
