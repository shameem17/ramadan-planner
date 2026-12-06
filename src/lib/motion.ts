/** CSS cannot override a smooth scroll requested from script, so ask the preference here. */
export const scrollBehavior = (): ScrollBehavior => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')
