"use client";

import { useState, useEffect, useMemo } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

const generateSineWaveData = (
  length: number,
  amplitude: number,
  frequency: number,
  phase: number
) => {
  return Array.from({ length }, (_, i) => ({
    time: i,
    value:
      Math.sin((i * frequency + phase)) * amplitude +
      (Math.random() - 0.5) * amplitude * 0.1,
  }));
};

interface SensorChartProps {
  title: string;
  isAnimating: boolean;
  yDomain: [number, number];
}

const chartConfig = {
  x: { label: "X-Axis", color: "hsl(var(--chart-1))" },
  y: { label: "Y-Axis", color: "hsl(var(--chart-2))" },
  z: { label: "Z-Axis", color: "hsl(var(--chart-3))" },
};

export function SensorChart({ title, isAnimating, yDomain }: SensorChartProps) {
  const [data, setData] = useState<any[]>([]);

  const fullData = useMemo(() => {
    const dataX = generateSineWaveData(100, yDomain[1] * 0.6, 0.2, 0);
    const dataY = generateSineWaveData(100, yDomain[1] * 0.8, 0.3, 1.5);
    const dataZ = generateSineWaveData(100, yDomain[1] * 0.4, 0.15, 3);
    return dataX.map((p, i) => ({ time: p.time, x: p.value, y: dataY[i].value, z: dataZ[i].value }));
  }, [yDomain]);
  
  const initialData = useMemo(() => fullData.slice(0, 50).map(d => ({ ...d, x:0, y:0, z:0 })), [fullData]);

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAnimating) {
      let currentIndex = 0;
      interval = setInterval(() => {
        setData((currentData) => {
          const nextPoint = fullData[currentIndex % fullData.length];
          const shiftedData = [...currentData.slice(1), nextPoint];
          currentIndex++;
          return shiftedData.map((d, i) => ({ ...d, time: i }));
        });
      }, 75);
    } else {
        setData(initialData);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAnimating, fullData, initialData]);

  return (
    <div className="flex flex-col">
      <h3 className="text-center font-headline text-lg mb-2">{title}</h3>
      <ChartContainer config={chartConfig} className="h-40 w-full">
        <AreaChart accessibilityLayer data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border)/0.5)" />
          <XAxis dataKey="time" tick={false} axisLine={false} />
          <YAxis domain={yDomain} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} axisLine={false} />
          <Tooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
          <defs>
            <linearGradient id="fillX" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="fillY" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="fillZ" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="x" stroke="hsl(var(--chart-1))" strokeWidth={2} fillOpacity={1} fill="url(#fillX)" />
          <Area type="monotone" dataKey="y" stroke="hsl(var(--chart-2))" strokeWidth={2} fillOpacity={1} fill="url(#fillY)" />
          <Area type="monotone" dataKey="z" stroke="hsl(var(--chart-3))" strokeWidth={2} fillOpacity={1} fill="url(#fillZ)" />
        </AreaChart>
      </ChartContainer>
    </div>
  );
}
