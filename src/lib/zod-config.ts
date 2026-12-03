import { z } from 'zod'

// Zod speeds up object parsing by compiling validators with `new Function`.
// Before doing so it probes whether eval is allowed. Our Content Security
// Policy (no 'unsafe-eval') blocks that probe, which is harmless but logs a
// CSP violation in every visitor's browser and fails Lighthouse's
// best-practices check. `jitless` skips the probe; our schemas are small, so
// the slower non-compiled path costs nothing noticeable.
//
// Import this module (for its side effect) before defining any schema that
// can end up in the browser bundle.
z.config({ jitless: true })
