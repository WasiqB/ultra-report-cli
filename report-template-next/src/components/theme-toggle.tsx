'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { Button } from './ui/button';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <Button
      variant='outline'
      size='lg'
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className='inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-border hover:bg-secondary transition-colors'
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      {theme === 'dark' ? (
        <>
          <Sun className='h-4 w-4' />
          <span className='text-sm font-medium'>Light</span>
        </>
      ) : (
        <>
          <Moon className='h-4 w-4' />
          <span className='text-sm font-medium'>Dark</span>
        </>
      )}
    </Button>
  );
}
