import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { NotationInput } from './NotationInput'

describe('NotationInput', () => {
  const defaultProps = {
    value: '',
    onChange: vi.fn(),
    onClear: vi.fn(),
  }

  it('should render input with placeholder', () => {
    render(<NotationInput {...defaultProps} />)

    const input = screen.getByPlaceholderText('df+2 EWGF WS+4...')
    expect(input).toBeInTheDocument()
  })

  it('should display current value', () => {
    render(<NotationInput {...defaultProps} value="df+2" />)

    const input = screen.getByRole('textbox')
    expect(input).toHaveValue('df+2')
  })

  it('should call onChange when typing', () => {
    const onChange = vi.fn()
    render(<NotationInput {...defaultProps} onChange={onChange} />)

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'f' } })

    expect(onChange).toHaveBeenCalledWith('f')
  })

  it('should show clear button when value exists', () => {
    render(<NotationInput {...defaultProps} value="df+2" />)

    const clearButton = screen.getByLabelText('Clear input (press Escape; Escape again restores)')
    expect(clearButton).toBeInTheDocument()
  })

  it('should not show clear button when empty', () => {
    render(<NotationInput {...defaultProps} value="" />)

    const clearButton = screen.queryByLabelText('Clear input (press Escape; Escape again restores)')
    expect(clearButton).not.toBeInTheDocument()
  })

  it('should call onClear when clear button clicked', () => {
    const onClear = vi.fn()
    render(<NotationInput {...defaultProps} value="df+2" onClear={onClear} />)

    const clearButton = screen.getByLabelText('Clear input (press Escape; Escape again restores)')
    fireEvent.click(clearButton)

    expect(onClear).toHaveBeenCalled()
  })

  it('should call onClear when Escape is pressed', () => {
    const onClear = vi.fn()
    render(<NotationInput {...defaultProps} value="df+2" onClear={onClear} />)

    const input = screen.getByRole('textbox')
    fireEvent.keyDown(input, { key: 'Escape' })

    expect(onClear).toHaveBeenCalled()
  })

  it('should call onRestore when Escape is pressed on an empty input', () => {
    const onClear = vi.fn()
    const onRestore = vi.fn()
    render(<NotationInput {...defaultProps} value="" onClear={onClear} onRestore={onRestore} />)

    const input = screen.getByRole('textbox')
    fireEvent.keyDown(input, { key: 'Escape' })

    expect(onRestore).toHaveBeenCalled()
    expect(onClear).not.toHaveBeenCalled()
  })

  it('should display errors when present', () => {
    const errors = [{ message: 'Unknown character: @', position: 1 }]
    render(<NotationInput {...defaultProps} errors={errors} />)

    expect(screen.getByText('Unknown character: @')).toBeInTheDocument()
  })

  it('should have aria-invalid when errors exist', () => {
    const errors = [{ message: 'Error', position: 0 }]
    render(<NotationInput {...defaultProps} errors={errors} />)

    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })

  it('should respect max length', () => {
    const onChange = vi.fn()
    render(<NotationInput {...defaultProps} onChange={onChange} />)

    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('maxLength', '500')
  })

  it('should have accessible label', () => {
    render(<NotationInput {...defaultProps} />)

    const input = screen.getByLabelText('Enter Tekken notation')
    expect(input).toBeInTheDocument()
  })
})
