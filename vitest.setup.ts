import { config } from 'dotenv'
import { vi } from 'vitest'

config()

// unstable_cache needs a Next request/incremental cache store; run callbacks directly in tests.
vi.mock('next/cache', () => ({
  unstable_cache: (fn: (...args: unknown[]) => unknown) => fn,
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}))
