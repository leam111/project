export const rules = [
  { label: "at least 8 characters", test: (p) => p.length >= 8 },
  { label: "an uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { label: "a lowercase letter", test: (p) => /[a-z]/.test(p) },
  { label: "a number", test: (p) => /[0-9]/.test(p) },
  { label: "a special character", test: (p) => /[^A-Za-z0-9]/.test(p) },
]

export const firstPasswordProblem = (password) => {
  for (const rule of rules) {
    if (!rule.test(password)) return "your password needs " + rule.label
  }
  return null
}