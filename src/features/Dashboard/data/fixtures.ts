// Dados locais e fictícios: não representam atividade comercial real.
export interface RevenuePoint {
  id: string
  value: number
}
export type RevenueSeries = readonly [RevenuePoint, ...RevenuePoint[]]
const values = [
  27840, 28210, 27620, 28917, 28030, 29150, 28700, 29410, 27600, 26500, 27910, 26200, 25900, 29500,
  31000, 29800, 32000, 30700, 30400, 30900, 28900, 31400, 29100, 27700, 29600, 28100, 27600, 29500,
  30100, 30240,
]
const month = values.map((value, index) => ({
  id: new Date(Date.UTC(2026, 1, 14 + index)).toISOString().slice(0, 10),
  value,
})) as [RevenuePoint, ...RevenuePoint[]]
const week = [6800, 7400, 7200, 8100, 7800, 8250, 8640].map((value, index) => ({
  id: new Date(Date.UTC(2026, 2, 9 + index)).toISOString().slice(0, 10),
  value,
})) as [RevenuePoint, ...RevenuePoint[]]
export const periods = {
  month: { revenue: 30240, leads: 129, conversion: 24, cycle: 14, points: month },
  week: { revenue: 8640, leads: 38, conversion: 28, cycle: 12, points: week },
} as const
export const leadViews = ['status', 'sources', 'qualification'] as const
export const groups = {
  status: [
    { id: 'open', count: 64 },
    { id: 'progress', count: 38 },
    { id: 'qualified', count: 22 },
    { id: 'lost', count: 5 },
  ],
  sources: [
    { id: 'organic', count: 54 },
    { id: 'referral', count: 39 },
    { id: 'paid', count: 24 },
    { id: 'events', count: 12 },
  ],
  qualification: [
    { id: 'hot', count: 48 },
    { id: 'warm', count: 56 },
    { id: 'cold', count: 25 },
  ],
} as const
export const groupColors = ['bg-primary', 'bg-primary/70', 'bg-primary/45', 'bg-primary/25']
export const contacts = [
  { id: 'ana', name: 'Ana Martins', company: 'Aurora Studio', initials: 'AM', stage: 'qualified' },
  { id: 'bruno', name: 'Bruno Costa', company: 'Norte Digital', initials: 'BC', stage: 'progress' },
  { id: 'clara', name: 'Clara Ribeiro', company: 'Forma Design', initials: 'CR', stage: 'open' },
  { id: 'daniel', name: 'Daniel Lima', company: 'Atlas Tech', initials: 'DL', stage: 'progress' },
] as const
export const deals = [
  { id: 'aurora', name: 'Aurora Studio', amount: 12400 },
  { id: 'norte', name: 'Norte Digital', amount: 8640 },
  { id: 'atlas', name: 'Atlas Tech', amount: 9200 },
]
export const retention = [
  {
    id: 'enterprise',
    values: [78, 82, 84, 88, 91, 95],
    opacity: 'fill-chart-3',
    marker: 'bg-chart-3',
  },
  {
    id: 'smb',
    values: [68, 73, 76, 80, 84, 90],
    opacity: 'fill-chart-2',
    marker: 'bg-chart-2',
  },
  {
    id: 'startup',
    values: [48, 52, 60, 65, 71, 80],
    opacity: 'fill-chart-1',
    marker: 'bg-chart-1',
  },
] as const
export const retentionMonths = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06']
export const detailRows = {
  calendar: ['review', 'demo', 'planning'],
  workflows: ['welcome', 'followup', 'renewal'],
  help: ['data', 'filters', 'privacy'],
  news: ['pipeline', 'sync', 'reports'],
  settings: [],
} as const
export type DetailPanel = 'contacts' | 'deals' | keyof typeof detailRows
