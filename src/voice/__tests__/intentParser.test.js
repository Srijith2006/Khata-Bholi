import { describe, it, expect } from 'vitest'
import { parseUtterance, yesNo } from '../intentParser'

describe('intentParser', () => {
  // Credit
  it('detects CREDIT intent from "udhaar"', () => {
    expect(parseUtterance('Suresh ne 500 udhaar liya').intent).toBe('CREDIT')
  })
  it('detects CREDIT from Devanagari "उधार"', () => {
    expect(parseUtterance('सुरेश ने 500 उधार लिया').intent).toBe('CREDIT')
  })

  // Payment
  it('detects PAYMENT intent from "diye"', () => {
    expect(parseUtterance('Ramesh ne 300 diye').intent).toBe('PAYMENT')
  })
  it('detects PAYMENT from Devanagari "दिए"', () => {
    expect(parseUtterance('रमेश ने 300 दिए').intent).toBe('PAYMENT')
  })

  // Balance query
  it('detects QUERY intent from "kitna baaki"', () => {
    expect(parseUtterance('Suresh ka kitna baaki hai').intent).toBe('QUERY')
  })
  it('detects QUERY from Devanagari "कितना"', () => {
    expect(parseUtterance('सुरेश का कितना बाकी है').intent).toBe('QUERY')
  })

  // Undo
  it('detects UNDO intent from "pichla hatao"', () => {
    expect(parseUtterance('pichla hatao').intent).toBe('UNDO')
  })
  it('detects UNDO from Devanagari "पिछला हटाओ"', () => {
    expect(parseUtterance('पिछला हटाओ').intent).toBe('UNDO')
  })

  // Remind
  it('detects REMIND intent from "reminder"', () => {
    expect(parseUtterance('reminder bhejo sabko').intent).toBe('REMIND')
  })

  // Amount extraction
  it('extracts amount from utterance', () => {
    expect(parseUtterance('Suresh ne 340 ka saman liya udhaar').amount).toBe(340)
  })

  // Name tokens
  it('extracts name tokens (stops removed)', () => {
    const r = parseUtterance('Suresh Kumar ne 500 udhaar liya')
    expect(r.nameTokens).toContain('suresh')
    expect(r.nameTokens).toContain('kumar')
  })
})

describe('yesNo', () => {
  it('detects yes from "haan"', () => {
    expect(yesNo('haan')).toBe('yes')
  })
  it('detects yes from "हाँ"', () => {
    expect(yesNo('हाँ')).toBe('yes')
  })
  it('detects no from "nahi"', () => {
    expect(yesNo('nahi')).toBe('no')
  })
  it('detects no from "नहीं"', () => {
    expect(yesNo('नहीं')).toBe('no')
  })
  it('returns null for unrelated text', () => {
    expect(yesNo('Suresh')).toBeNull()
  })
})
