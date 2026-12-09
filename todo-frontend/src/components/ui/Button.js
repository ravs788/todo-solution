import React from 'react';
import '../../css/ui.css';

// Busy buttons block repeated actions; callers retain native submit semantics.
export default function Button({ variant = 'primary', className = '', busy = false, disabled = false, children, ...props }) {
  return (
    <button type="button" {...props} disabled={disabled || busy} aria-busy={busy || undefined}
      className={`ui-button ui-button--${variant} ${className}`.trim()}>
      {children}
    </button>
  );
}
