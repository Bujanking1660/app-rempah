'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

type SalesChartItem = {
  tanggal: string
  omzet: number
}

type Props = {
  data: SalesChartItem[]
}

export default function SalesChart({ data }: Props) {
  return (
    <div className="w-full min-w-0 rounded-xl" style={{ height: 320 }}>
      <ResponsiveContainer
        width="100%"
        height="100%"
        minWidth={0}
        initialDimension={{ width: 400, height: 320 }}
      >
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="tanggal" />
          <YAxis />
          <Tooltip
            formatter={(value) => [
              `Rp ${Number(value ?? 0).toLocaleString('id-ID')}`,
              'Omzet',
            ]}
          />
          <Line
            type="monotone"
            dataKey="omzet"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}