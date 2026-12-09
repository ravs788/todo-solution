import React from 'react';
import '../../css/ui.css';

export default function Feedback({ tone = 'info', children, ...props }) {
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} {...props} className={`ui-feedback ui-feedback--${tone}`}>
      {children}
    </div>
  );
}
