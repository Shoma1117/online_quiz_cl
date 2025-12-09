import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Home from './page'

describe('Home page - Testing Library verification', () => {
  it('should render the page with heading', () => {
    render(<Home />)

    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toBeInTheDocument()
    expect(heading).toHaveTextContent('To get started')
  })

  it('should render navigation links', () => {
    render(<Home />)

    const templateLink = screen.getByRole('link', { name: /templates/i })
    const learningLink = screen.getByRole('link', { name: /learning/i })

    expect(templateLink).toBeInTheDocument()
    expect(learningLink).toBeInTheDocument()
  })

  it('should render action buttons', () => {
    render(<Home />)

    const deployLink = screen.getByRole('link', { name: /deploy now/i })
    const docsLink = screen.getByRole('link', { name: /documentation/i })

    expect(deployLink).toBeInTheDocument()
    expect(docsLink).toBeInTheDocument()
  })
})
