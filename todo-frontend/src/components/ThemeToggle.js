import React from 'react';
import Button from './ui/Button';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = ({ colorVar = '--ui-text' }) => {
  const { isDarkMode, toggleTheme } = useTheme();

  const handleClick = () => {
    toggleTheme();
  };

  return (
    <Button variant="secondary" onClick={handleClick} className="ui-theme-toggle"
      style={{ color: `var(${colorVar})` }}
      title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDarkMode ? '☀️' : '🌙'}
    </Button>
  );
};

export default ThemeToggle;
