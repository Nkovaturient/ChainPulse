'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import { MODEL_MENU } from '@/lib/chat-models';

interface Props {
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
}

export default function ModelSelect({ value, onChange, disabled = false }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [box, setBox] = useState<{ left: number; bottom: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const selected = MODEL_MENU.find((item) => item.id === value) ?? MODEL_MENU[0];

  const place = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = 240;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    setBox({ left, bottom: window.innerHeight - rect.top + 8 });
  };

  useEffect(() => {
    if (!open) return;
    place();
    const onPlace = () => place();
    const onDoc = (event: MouseEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    window.addEventListener('resize', onPlace);
    window.addEventListener('scroll', onPlace, true);
    document.addEventListener('mousedown', onDoc);
    return () => {
      window.removeEventListener('resize', onPlace);
      window.removeEventListener('scroll', onPlace, true);
      document.removeEventListener('mousedown', onDoc);
    };
  }, [open]);

  const choose = (id: string) => {
    onChange(id);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setActive(Math.max(0, MODEL_MENU.findIndex((item) => item.id === selected.id)));
        setOpen(true);
        return;
      }
      setActive((index) => Math.min(MODEL_MENU.length - 1, index + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setActive(Math.max(0, MODEL_MENU.findIndex((item) => item.id === selected.id)));
        setOpen(true);
        return;
      }
      setActive((index) => Math.max(0, index - 1));
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!open) {
        setActive(Math.max(0, MODEL_MENU.findIndex((item) => item.id === selected.id)));
        setOpen(true);
        return;
      }
      const item = MODEL_MENU[active];
      if (item) choose(item.id);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          if (disabled) return;
          setActive(Math.max(0, MODEL_MENU.findIndex((item) => item.id === selected.id)));
          setOpen((current) => !current);
        }}
        onKeyDown={onKeyDown}
        className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors hover:bg-[var(--bg-card2)] disabled:opacity-40"
        style={{ color: 'var(--text-muted)' }}
      >
        <span className="max-w-[9rem] truncate">{selected.label}</span>
        <ChevronDown size={12} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && box && createPortal(
        <ul
          ref={menuRef}
          id={listId}
          role="listbox"
          aria-label="Model"
          className="model-menu fixed z-[80] w-[240px] overflow-hidden rounded-xl border py-1 shadow-lg"
          style={{
            left: box.left,
            bottom: box.bottom,
            background: 'var(--bg-card)',
            borderColor: 'var(--glass-read-border)',
            color: 'var(--text)',
          }}
        >
          {MODEL_MENU.map((item, index) => {
            const isSelected = item.id === selected.id;
            const isActive = index === active;
            return (
              <li key={item.id} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(item.id)}
                  className="flex w-full flex-col items-start px-3 py-1.5 text-left"
                  style={{
                    background: isActive ? 'var(--bg-card2)' : 'transparent',
                    color: 'var(--text)',
                  }}
                >
                  <span className="text-xs font-medium">{item.label}</span>
                  <span className="text-[10px] leading-snug" style={{ color: 'var(--text-muted)' }}>
                    {item.hint}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>,
        document.body,
      )}
    </div>
  );
}
