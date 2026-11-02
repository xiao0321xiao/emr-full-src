import { useState } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@client/src/components/ui/popover';
import { Button } from '@client/src/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@client/src/components/ui/command';
import { ChevronsUpDown, Check, Plus, X } from 'lucide-react';
import { cn } from '@client/src/lib/utils';

export interface ComboboxSelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

interface ComboboxSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: ComboboxSelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  allowCustom?: boolean;
  allowClear?: boolean;
  clearLabel?: string;
  className?: string;
  disabled?: boolean;
  size?: 'sm' | 'default';
  ariaLabel?: string;
}

export function ComboboxSelect({
  value,
  onChange,
  options,
  placeholder = '请选择',
  searchPlaceholder = '搜索...',
  allowCustom = false,
  allowClear = false,
  clearLabel = '清除（恢复待查）',
  className,
  disabled = false,
  size = 'default',
  ariaLabel,
}: ComboboxSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selectedOption = options.find((o) => o.value === value);
  const displayLabel = selectedOption
    ? selectedOption.label
    : value
      ? value
      : placeholder;

  const exactMatch = options.some(
    (o) => o.label.toLowerCase() === search.toLowerCase(),
  );
  const canAddCustom =
    allowCustom && search.trim() !== '' && !exactMatch;

  const handleSelect = (currentValue: string) => {
    onChange(currentValue);
    setOpen(false);
    setSearch('');
  };

  const handleAddCustom = () => {
    const trimmed = search.trim();
    if (!trimmed) return;
    onChange(trimmed);
    setOpen(false);
    setSearch('');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size={size}
          role="combobox"
          aria-expanded={open}
          aria-label={ariaLabel}
          disabled={disabled}
          className={cn(
            'w-full justify-between font-normal',
            !value && 'text-muted-foreground',
            className,
          )}
        >
          <span className="truncate">{displayLabel}</span>
          <span className="flex items-center gap-1">
            {allowClear && value && !disabled && (
              <X
                className="h-4 w-4 shrink-0 opacity-50 hover:opacity-100 hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange('');
                }}
                aria-label={clearLabel}
              />
            )}
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 min-w-48" align="start" sideOffset={2}>
        <Command filter={(val, s) => {
          if (val.toLowerCase().includes(s.toLowerCase())) return 1;
          return 0;
        }}>
          <CommandInput
            placeholder={searchPlaceholder}
            value={search}
            onValueChange={setSearch}
          />
          <CommandList
            className="max-h-64 overflow-y-auto"
            onWheel={(e) => {
              e.stopPropagation();
            }}
          >
            <CommandEmpty>
              {allowCustom ? '无匹配项，可手动新增' : '无匹配项'}
            </CommandEmpty>
            <CommandGroup>
              {value && (
                <CommandItem
                  value="__clear__"
                  onSelect={() => handleSelect('')}
                  className="text-slate-500"
                >
                  <X className="mr-2 h-4 w-4" />
                  {clearLabel}
                </CommandItem>
              )}
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => handleSelect(option.value)}
                >
                  {option.icon ? (
                    <span
                      className={cn(
                        'mr-2 flex h-4 w-4 shrink-0 items-center justify-center',
                        value === option.value ? 'opacity-100' : 'opacity-60',
                      )}
                    >
                      {option.icon}
                    </span>
                  ) : (
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        value === option.value ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                  )}
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
            {canAddCustom && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    value={`__custom__:${search}`}
                    onSelect={handleAddCustom}
                    className="text-blue-600"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    新增 "{search}"
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
