import { mkdir, writeFile } from 'node:fs/promises'
import { dashboardData } from '../src/mocks/demo/data'
import { DashboardSchema } from '../src/features/Business/schemas/dashboard'

// Public, fictional snapshot: lets the hosted demo work without a real HR backend.
const data = DashboardSchema.parse(dashboardData)
const directory = new URL('../dist/api/demo/', import.meta.url)
await mkdir(directory, { recursive: true })
await writeFile(new URL('dashboard', directory), JSON.stringify(data))
console.log('Prepared public demo snapshot: /api/demo/dashboard')
