import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CreditBlock } from './CreditBlock'
import { Rating } from './Rating'

describe('Rating', () => {
  it('describes the score in words for screen readers', () => {
    render(<Rating value={8} />)
    expect(screen.getByText('IMDb rating 8.0 out of 10')).toBeInTheDocument()
  })

  it('shows nothing when the film has no score', () => {
    const { container } = render(<Rating value={null} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('CreditBlock', () => {
  it('lists names under each credit and leaves out empty credits', () => {
    render(
      <CreditBlock
        credits={[
          { label: 'starring', names: ['Orson Welles', 'Joseph Cotten'] },
          { label: 'written by', names: [] },
        ]}
      />,
    )
    expect(screen.getByText('Orson Welles, Joseph Cotten')).toBeInTheDocument()
    expect(screen.queryByText('written by')).not.toBeInTheDocument()
  })
})
