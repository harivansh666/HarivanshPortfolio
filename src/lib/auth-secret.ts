function trim(value: string | undefined) {
  return value?.trim() ?? "";
}

/** Provided via env or inferred in `next.config.js` (`env` entries + process.env mutations). Read-only — do not mutate `process.env` here (breaks Next inlining). */
const authSecret = trim(process.env.NEXTAUTH_SECRET) || trim(process.env.AUTH_SECRET);

export { authSecret };
