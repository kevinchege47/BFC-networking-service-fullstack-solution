import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { RegisterDeviceModal } from '../components/RegisterDeviceModal';

const mockRegister = vi.hoisted(() => vi.fn());

vi.mock('../api/devices', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/devices')>();
  return {
    ...actual,
    devicesApi: { register: mockRegister },
  };
});

describe('RegisterDeviceModal', () => {
  const onClose = vi.fn();
  const onSuccess = vi.fn();

  beforeEach(() => { vi.clearAllMocks(); });

  it('renders all form fields', () => {
    render(<RegisterDeviceModal onClose={onClose} onSuccess={onSuccess} />);
    expect(screen.getByLabelText(/Device Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Device Type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Hostname/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Location/i)).toBeInTheDocument();
  });

  it('calls onClose when Cancel is clicked', () => {
    render(<RegisterDeviceModal onClose={onClose} onSuccess={onSuccess} />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalled();
  });

  it('submits form and calls onSuccess and onClose', async () => {
    mockRegister.mockResolvedValue({ id: '1', name: 'Test' });
    render(<RegisterDeviceModal onClose={onClose} onSuccess={onSuccess} />);

    fireEvent.change(screen.getByLabelText(/Device Name/i), { target: { value: 'My Router' } });
    fireEvent.change(screen.getByLabelText(/Hostname/i), { target: { value: '10.0.0.1' } });
    fireEvent.change(screen.getByLabelText(/Location/i), { target: { value: 'DC1' } });
    fireEvent.click(screen.getByText('Register Device'));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(onClose).toHaveBeenCalled();
  });

  it('shows error message on API failure', async () => {
    const { ApiError } = await import('../api/devices');
    mockRegister.mockRejectedValue(new ApiError(409, 'Hostname already registered'));
    render(<RegisterDeviceModal onClose={onClose} onSuccess={onSuccess} />);

    fireEvent.change(screen.getByLabelText(/Device Name/i), { target: { value: 'X' } });
    fireEvent.change(screen.getByLabelText(/Hostname/i), { target: { value: '10.0.0.1' } });
    fireEvent.change(screen.getByLabelText(/Location/i), { target: { value: 'Y' } });
    fireEvent.click(screen.getByText('Register Device'));

    await waitFor(() =>
        expect(screen.getByText('Hostname already registered')).toBeInTheDocument()
    );
    expect(onSuccess).not.toHaveBeenCalled();
  });
});