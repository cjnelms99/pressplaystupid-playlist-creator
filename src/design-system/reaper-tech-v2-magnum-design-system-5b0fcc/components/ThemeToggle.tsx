import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Monitor, Moon, Sun } from 'lucide-react';
import { Button } from '@/design-system/reaper-tech-v2-magnum-design-system-5b0fcc/components/ui/button';

type ThemeToggleProps = {
  variant?: 'icon' | 'segmented';
};

export const ThemeToggle = ({ variant = 'icon' }: ThemeToggleProps) => {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (variant === 'segmented') {
    const active = mounted ? theme ?? 'system' : 'system';
    const options = [
      { value: 'light', label: 'Light', icon: Sun },
      { value: 'dark', label: 'Dark', icon: Moon },
      { value: 'system', label: 'System', icon: Monitor },
    ] as const;

    return (
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Theme mode">
        {options.map(({ value, label, icon: Icon }) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={active === value ? 'default' : 'outline'}
            onClick={() => setTheme(value)}
            className="w-full"
          >
            <Icon className="h-4 w-4" />
            {label}
          </Button>
        ))}
      </div>
    );
  }

  const isDark = mounted ? resolvedTheme === 'dark' : false;

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {isDark ? <Sun className="h-4 w-4 text-accent" /> : <Moon className="h-4 w-4 text-primary" />}
    </Button>
  );
};