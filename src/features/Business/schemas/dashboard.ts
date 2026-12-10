import { z } from 'zod'

export const DepartmentIdSchema = z.enum(['engineering', 'sales', 'people', 'design'])
export const CandidateStageSchema = z.enum(['screening', 'interview', 'offer', 'hired'])
const count = z.number().int().nonnegative()
const id = z.string().min(1)

export const DashboardSchema = z
  .object({
    departments: z.array(
      z.object({
        id: DepartmentIdSchema,
        employees: count,
        retention: z.number().min(0).max(100),
      }),
    ),
    months: z.array(
      z.object({
        month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
        department: DepartmentIdSchema,
        applications: count,
        screened: count,
        interviews: count,
        offers: count,
        hires: count,
        target: count,
      }),
    ),
    jobs: z.array(
      z.object({
        id,
        role: z.enum([
          'frontend',
          'backend',
          'productDesigner',
          'accountExecutive',
          'peopleAnalyst',
          'customerSuccess',
        ]),
        department: DepartmentIdSchema,
        model: z.enum(['remote', 'hybrid']),
        openings: count,
        applicants: count,
        status: z.enum(['open', 'paused']),
      }),
    ),
    candidates: z.array(
      z.object({
        id,
        name: z.string().min(1),
        email: z.email(),
        jobId: id,
        stage: CandidateStageSchema,
        score: z.number().int().min(0).max(100),
        appliedAt: z.iso.date(),
      }),
    ),
    interviews: z.array(
      z.object({
        id,
        candidateId: id,
        at: z.iso.datetime({ offset: true }),
        interviewer: z.string().min(1),
        kind: z.enum(['technical', 'culture', 'leadership']),
      }),
    ),
    onboarding: z.array(
      z.object({
        id,
        name: z.string().min(1),
        jobId: id,
        tasks: z
          .array(
            z.object({
              id: z.enum(['documents', 'equipment', 'welcome', 'profile']),
              done: z.boolean(),
            }),
          )
          .min(1),
      }),
    ),
  })
  .superRefine((dashboard, ctx) => {
    function checkUnique(keys: string[], path: (string | number)[]) {
      const seen = new Set<string>()
      keys.forEach((key, index) => {
        if (seen.has(key)) {
          ctx.addIssue({ code: 'custom', path: [...path, index], message: 'Duplicate identifier' })
        }
        seen.add(key)
      })
    }

    for (const collection of [
      'departments',
      'jobs',
      'candidates',
      'interviews',
      'onboarding',
    ] as const) {
      checkUnique(
        dashboard[collection].map((item) => item.id),
        [collection],
      )
    }
    checkUnique(
      dashboard.months.map((item) => JSON.stringify([item.month, item.department])),
      ['months'],
    )
    dashboard.onboarding.forEach((person, index) => {
      checkUnique(
        person.tasks.map((task) => task.id),
        ['onboarding', index, 'tasks'],
      )
    })
  })

export type Dashboard = z.infer<typeof DashboardSchema>
export type DepartmentId = z.infer<typeof DepartmentIdSchema>
export type Candidate = Dashboard['candidates'][number]
export type Job = Dashboard['jobs'][number]
export type Onboarding = Dashboard['onboarding'][number]
export type MonthlySummary = Pick<Dashboard['months'][number], 'month' | 'hires' | 'target'>
