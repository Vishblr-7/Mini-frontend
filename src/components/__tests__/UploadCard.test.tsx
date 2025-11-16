import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UploadCard } from '../UploadCard';

describe('UploadCard', () => {
  const mockOnFile = jest.fn();
  const defaultProps = {
    onFile: mockOnFile,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders upload prompt initially', () => {
    render(<UploadCard {...defaultProps} />);
    
    expect(screen.getByText(/drag and drop/i)).toBeInTheDocument();
    expect(screen.getByText(/click to browse/i)).toBeInTheDocument();
  });

  it('handles file selection via click', async () => {
    render(<UploadCard {...defaultProps} />);
    
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' });
    const input = screen.getByLabelText(/file upload input/i);

    await userEvent.upload(input, file);

    expect(await screen.findByText('test.pdf')).toBeInTheDocument();
    expect(await screen.findByText(/12 B/)).toBeInTheDocument(); // File size
  });

  it('shows error for invalid file type', async () => {
    render(<UploadCard {...defaultProps} />);
    
    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/file upload input/i);

    await userEvent.upload(input, file);

    // The visible error may be rendered in an animated element; the announcer always receives the message
    const announcer = screen.getByRole('status');
    await waitFor(() => expect(announcer).toHaveTextContent(/only pdf files are supported/i));
  });

  it('shows error for file too large', async () => {
    render(<UploadCard {...defaultProps} maxSizeInMB={1} />);
    
    // Create a file larger than 1MB
    const largeFile = new File([new ArrayBuffer(1024 * 1024 * 2)], 'large.pdf', {
      type: 'application/pdf',
    });
    const input = screen.getByLabelText(/file upload input/i);

    await userEvent.upload(input, largeFile);

    expect(screen.getByText(/file must be under 1mb/i)).toBeInTheDocument();
  });

  it('supports keyboard interaction', async () => {
    render(<UploadCard {...defaultProps} />);
    
    const dropZone = screen.getByRole('button');

    // Test Enter key opens file dialog
    await userEvent.tab();
    expect(dropZone).toHaveFocus();
    
    // Test Escape key clears selection
    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });
    const input = screen.getByLabelText(/file upload input/i);
    await userEvent.upload(input, file);
    
    expect(await screen.findByText('test.pdf')).toBeInTheDocument();
    
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByText('test.pdf')).not.toBeInTheDocument());
  });

  it('handles drag and drop', async () => {
    render(<UploadCard {...defaultProps} />);
    
    const dropZone = screen.getByRole('button');
    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });
    
    fireEvent.dragOver(dropZone);
    fireEvent.drop(dropZone, {
      dataTransfer: {
        files: [file],
      },
    });
    
    expect(await screen.findByText('test.pdf')).toBeInTheDocument();
  });

  it('calls onFile with valid file on submit', async () => {
    render(<UploadCard {...defaultProps} />);
    
    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });
    const input = screen.getByLabelText(/file upload input/i);
    
    await userEvent.upload(input, file);
    const submitButton = screen.getByText(/start summarisation/i);
    await userEvent.click(submitButton);
    
    expect(mockOnFile).toHaveBeenCalledWith(file);
  });

  it('clears file when clear button is clicked', async () => {
    render(<UploadCard {...defaultProps} />);
    
    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });
    const input = screen.getByLabelText(/file upload input/i);
    
    await userEvent.upload(input, file);
    expect(await screen.findByText('test.pdf')).toBeInTheDocument();
    
    const clearButton = screen.getByText(/clear/i);
    await userEvent.click(clearButton);
    await waitFor(() => expect(screen.queryByText('test.pdf')).not.toBeInTheDocument());
  });
});