import { describe, it, expect } from 'vitest'
import { matchCustomers, tokens } from '../nameMatcher'

const CUSTOMERS = [
  { id: '1', name: 'Suresh Kumar', aliases: ['सुरेश कुमार'] },
  { id: '2', name: 'Suresh Patel', aliases: ['सुरेश पटेल'] },
  { id: '3', name: 'Ramesh', aliases: ['रमेश'] },
  { id: '4', name: 'Sunita Devi', aliases: ['सुनीता देवी', 'सुनीता'] },
  { id: '5', name: 'Mohammad Aslam', aliases: ['मोहम्मद असलम', 'असलम'] },
]

describe('nameMatcher', () => {
  it('matches exact name "Suresh Kumar"', () => {
    const r = matchCustomers(tokens('Suresh Kumar'), CUSTOMERS)
    expect(r.length).toBe(1)
    expect(r[0].name).toBe('Suresh Kumar')
  })

  it('fuzzy matches "Suraish" to a Suresh', () => {
    const r = matchCustomers(tokens('Suraish'), CUSTOMERS)
    expect(r.length).toBeGreaterThanOrEqual(1)
    expect(r.some(c => c.name.includes('Suresh'))).toBe(true)
  })

  it('ambiguous "Suresh" returns 2 customers', () => {
    const r = matchCustomers(tokens('Suresh'), CUSTOMERS)
    expect(r.length).toBe(2)
    expect(r.map(c => c.name).sort()).toEqual(['Suresh Kumar', 'Suresh Patel'])
  })

  it('matches Ramesh exactly', () => {
    const r = matchCustomers(tokens('Ramesh'), CUSTOMERS)
    expect(r.length).toBe(1)
    expect(r[0].name).toBe('Ramesh')
  })

  it('returns empty for unknown name', () => {
    const r = matchCustomers(tokens('Priya'), CUSTOMERS)
    expect(r.length).toBe(0)
  })

  it('tokens splits and lowercases', () => {
    expect(tokens('Suresh Kumar')).toEqual(['suresh', 'kumar'])
  })
})
