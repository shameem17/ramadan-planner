const BN_DIGITS = '০১২৩৪৫৬৭৮৯'

export const toLatinDigits = (text: string) => text.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))

/**
 * Comparison form for typed searches; never for display. Keyboards write য়, ড় and ঢ় either as one
 * code point or as two, and NFC gives both the same form.
 */
export const searchForm = (text: string) => toLatinDigits(text.normalize('NFC')).trim()
