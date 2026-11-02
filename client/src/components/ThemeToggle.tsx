import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '@client/src/contexts/ThemeContext';
import { Button } from '@client/src/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@client/src/components/ui/dropdown-menu';

export function ThemeToggle() {
  const { mode, setMode, isDark } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="切换主题">
          {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => setMode('light')}
          className={mode === 'light' ? 'text-primary' : ''}
        >
          <Sun className="mr-2 h-4 w-4" />
          <span>浅色模式</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setMode('dark')}
          className={mode === 'dark' ? 'text-primary' : ''}
        >
          <Moon className="mr-2 h-4 w-4" />
          <span>暗黑模式</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setMode('system')}
          className={mode === 'system' ? 'text-primary' : ''}
        >
          <Monitor className="mr-2 h-4 w-4" />
          <span>跟随系统</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
