import React, { useEffect, useMemo, useState } from "react";
import ReactECharts from "echarts-for-react";

const MACHINES = ["Ligne A", "Ligne B", "Ligne C", "Ligne D", "Ligne E"];
const TIMES = Array.from({ length: 12 }, (_, index) => `${index * 5} min`);

const generateMatrix = () =>
  MACHINES.flatMap((_, row) =>
    TIMES.map((_, column) => [column, row, Math.round(Math.random() * 100)])
  );

export default function RealtimeEnergyChart() {
  const [data, setData] = useState(generateMatrix());

  useEffect(() => {
    const interval = setInterval(() => {
      setData(generateMatrix());
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const option = useMemo(
    () => ({
      tooltip: {
        position: "top",
        backgroundColor: "rgba(7, 11, 24, 0.85)",
        borderColor: "rgba(22, 224, 244, 0.4)",
        borderWidth: 1,
        textStyle: { color: "#e2e8f0" },
        formatter: ({ value }) => {
          const machine = MACHINES[value[1]];
          const time = TIMES[value[0]];
          return `${machine}<br/>${time}<br/><b>${value[2]} kWh</b>`;
        }
      },
      grid: { height: "70%", top: "10%" },
      xAxis: {
        type: "category",
        data: TIMES,
        splitArea: { show: true },
        axisLine: { lineStyle: { color: "rgba(226, 232, 240, 0.35)" } },
        axisLabel: { color: "rgba(226, 232, 240, 0.7)" }
      },
      yAxis: {
        type: "category",
        data: MACHINES,
        splitArea: { show: true },
        axisLine: { lineStyle: { color: "rgba(226, 232, 240, 0.35)" } },
        axisLabel: { color: "rgba(226, 232, 240, 0.7)" }
      },
      visualMap: {
        min: 0,
        max: 100,
        calculable: true,
        orient: "horizontal",
        left: "center",
        bottom: "3%",
        textStyle: { color: "rgba(226, 232, 240, 0.75)" },
        inRange: {
          color: ["#0babd8", "#16e0f4", "#ff7b29"]
        }
      },
      series: [
        {
          name: "Consommation",
          type: "heatmap",
          data,
          label: { show: false },
          emphasis: {
            itemStyle: {
              shadowBlur: 12,
              shadowColor: "rgba(15, 23, 42, 0.5)"
            }
          }
        }
      ]
    }),
    [data]
  );

  return (
    <div className="energy-chart">
      <ReactECharts option={option} style={{ height: 360 }} />
    </div>
  );
}
