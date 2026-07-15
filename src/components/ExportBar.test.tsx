import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ExportBar } from './ExportBar'

describe('ExportBar', () => {
  const mockTokens = [
    { type: 'direction' as const, value: 'df', display: 'df' },
    { type: 'button' as const, value: '2', display: '2' },
  ]

  const defaultProps = {
    tokens: mockTokens,
    notation: 'df+2',
    hasErrors: false,
    getShareableUrl: vi.fn(() => 'https://example.com?n=df%2B2'),
    showToast: vi.fn(),
  }

  it('should render download button', () => {
    render(<ExportBar {...defaultProps} />)

    const downloadButton = screen.getByLabelText('Download as PNG image')
    expect(downloadButton).toBeInTheDocument()
  })

  it('should render copy buttons', () => {
    render(<ExportBar {...defaultProps} />)

    expect(screen.getByLabelText('Copy image to clipboard')).toBeInTheDocument()
    expect(screen.getByLabelText('Copy shareable URL to clipboard')).toBeInTheDocument()
    expect(screen.getByLabelText('Copy notation text to clipboard')).toBeInTheDocument()
  })

  it('should disable buttons when notation is empty', () => {
    render(<ExportBar {...defaultProps} notation="" tokens={[]} />)

    const downloadButton = screen.getByLabelText('Download as PNG image')
    expect(downloadButton).toBeDisabled()
  })

  it('should disable image buttons when notation has errors, but keep text/URL copy enabled', () => {
    render(<ExportBar {...defaultProps} hasErrors={true} />)

    const downloadButton = screen.getByLabelText('Download as PNG image')
    expect(downloadButton).toBeDisabled()
    expect(screen.getByLabelText('Copy image to clipboard')).toBeDisabled()

    expect(screen.getByLabelText('Copy shareable URL to clipboard')).not.toBeDisabled()
    expect(screen.getByLabelText('Copy notation text to clipboard')).not.toBeDisabled()
  })

  it('should enable buttons when notation exists', () => {
    render(<ExportBar {...defaultProps} />)

    const downloadButton = screen.getByLabelText('Download as PNG image')
    expect(downloadButton).not.toBeDisabled()
  })

  it('should have export options group role', () => {
    render(<ExportBar {...defaultProps} />)

    const group = screen.getByRole('group', { name: 'Export options' })
    expect(group).toBeInTheDocument()
  })

  it('should call getShareableUrl when copy URL clicked', async () => {
    const getShareableUrl = vi.fn(() => 'https://example.com')

    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    })

    render(<ExportBar {...defaultProps} getShareableUrl={getShareableUrl} />)

    const copyUrlButton = screen.getByLabelText('Copy shareable URL to clipboard')
    fireEvent.click(copyUrlButton)

    expect(getShareableUrl).toHaveBeenCalled()
  })
})
