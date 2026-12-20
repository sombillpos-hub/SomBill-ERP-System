import { STEPS, type StepKey } from '@onboarding/data/setup'
import { useSetup } from '@onboarding/store/setup'

export function useReadiness() {
  const done = useSetup((s) => s.done)
  const skipped = useSetup((s) => s.skipped)
  const total = STEPS.reduce((a, s) => a + (s.required ? 2 : 1), 0)
  const got = STEPS.reduce((a, s) => a + (done[s.key] ? (s.required ? 2 : 1) : 0), 0)
  const pct = Math.round((got / total) * 100)
  const doneCount = STEPS.filter((s) => done[s.key]).length
  const requiredLeft = STEPS.filter((s) => s.required && s.key !== 'golive' && !done[s.key])
  const minsLeft = STEPS.filter((s) => !done[s.key] && !skipped[s.key]).reduce((a, s) => a + s.mins, 0)
  return { pct, doneCount, requiredLeft, minsLeft, done, skipped }
}

export const stepIndex = (k: StepKey) => STEPS.findIndex((s) => s.key === k)
export const nextStep = (k: StepKey) => STEPS[stepIndex(k) + 1]?.key
export const prevStep = (k: StepKey) => STEPS[stepIndex(k) - 1]?.key
