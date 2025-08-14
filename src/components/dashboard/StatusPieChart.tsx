"use client";

import { Pie, PieChart, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS = ['#0B3C5D', '#D9A441', '#328CC1', '#1D2731', '#22c55e', '#ef4444']

export default function StatusPieChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-2 text-sm text-slate-500">Transactions by status</div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
              {data.map((_, idx) => (
                <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}