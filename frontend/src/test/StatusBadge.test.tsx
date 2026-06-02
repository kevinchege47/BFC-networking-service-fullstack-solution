import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from '../components/StatusBadge';

describe('StatusBadge', () => {
  it('renders "No Data" when status is null', () => {
    render(<StatusBadge status={null} />);
    expect(screen.getByText('No Data')).toBeInTheDocument();
  });

  it('renders ONLINE label', () => {
    render(<StatusBadge status="ONLINE" />);
    expect(screen.getByText('Online')).toBeInTheDocument();
  });

  it('renders OFFLINE label', () => {
    render(<StatusBadge status="OFFLINE" />);
    expect(screen.getByText('Offline')).toBeInTheDocument();
  });

  it('renders DEGRADED label', () => {
    render(<StatusBadge status="DEGRADED" />);
    expect(screen.getByText('Degraded')).toBeInTheDocument();
  });

  it('appends Stale tag when stale=true', () => {
    render(<StatusBadge status="ONLINE" stale={true} />);
    expect(screen.getByText(/Stale/)).toBeInTheDocument();
  });

  it('does not show Stale tag when stale=false', () => {
    render(<StatusBadge status="ONLINE" stale={false} />);
    expect(screen.queryByText(/Stale/)).not.toBeInTheDocument();
  });
});
