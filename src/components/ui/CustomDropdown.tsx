import { useState, useRef, useEffect, type FC, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
  count?: number | string;
}

interface CustomDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  className?: string;
  menuClassName?: string;
  disabled?: boolean;
}

const CustomDropdown: FC<CustomDropdownProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select option...',
  className = '',
  menuClassName = '',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Attach global outside-click & Escape listeners only while open
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Keep highlighted option scrolled into view
  useEffect(() => {
    if (!isOpen || highlightedIndex < 0) return;
    optionRefs.current[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, highlightedIndex]);

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;
  const selectedLabel = selectedOption ? selectedOption.label : placeholder;

  const openMenu = () => {
    if (disabled) return;
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : options.length > 0 ? 0 : -1);
    setIsOpen(true);
  };

  const toggleMenu = () => {
    if (disabled) return;
    if (isOpen) {
      setIsOpen(false);
    } else {
      openMenu();
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!isOpen) {
        openMenu();
      } else if (options.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) {
        openMenu();
      } else if (options.length > 0) {
        setHighlightedIndex((prev) => (prev <= 0 ? options.length - 1 : prev - 1));
      }
    } else if (event.key === 'Home' && isOpen && options.length > 0) {
      event.preventDefault();
      setHighlightedIndex(0);
    } else if (event.key === 'End' && isOpen && options.length > 0) {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
    } else if (event.key === 'Enter' && isOpen && highlightedIndex >= 0 && options[highlightedIndex]) {
      event.preventDefault();
      onChange(options[highlightedIndex].value);
      setIsOpen(false);
    }
  };

  return (
    <div className={`relative w-full group ${isOpen ? 'z-50' : 'z-10'}`} ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={toggleMenu}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        className={`w-full flex items-center justify-between pl-3 sm:pl-5 pr-7 sm:pr-10 py-2 sm:py-3 rounded-xl sm:rounded-full border text-left transition-all duration-200 cursor-pointer text-[11px] sm:text-sm font-semibold shadow-xs ${
          isOpen
            ? 'border-[#006837] bg-white ring-3 ring-[#006837]/15 shadow-sm text-gray-900'
            : 'border-gray-200/90 bg-gray-50/70 hover:bg-white hover:border-emerald-500/60 text-gray-800'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="truncate pr-1 sm:pr-2">{selectedLabel}</span>
        <ChevronDown
          className={`absolute right-2.5 sm:right-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-700 pointer-events-none transition-transform duration-200 ${
            isOpen ? 'rotate-180' : 'group-hover:translate-y-[1px]'
          }`}
        />
      </button>

      {/* Styled Dropdown Menu Popover */}
      {isOpen && (
        <div
          className={`absolute left-0 right-0 top-[calc(100%+6px)] z-[100] min-w-full bg-white border border-gray-200/90 rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.18),0_4px_12px_rgba(0,0,0,0.06)] p-1.5 max-h-60 overflow-y-auto dropdown-scrollbar animate-in fade-in-0 zoom-in-95 duration-150 ${menuClassName}`}
          role="listbox"
        >
          {options.length === 0 ? (
            <div className="py-3 px-4 text-center text-xs text-gray-400 font-medium">
              No options available
            </div>
          ) : (
            options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === highlightedIndex;
              return (
                <button
                  key={opt.value}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-left transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 text-white font-bold shadow-xs'
                      : isHighlighted
                      ? 'bg-emerald-50 text-emerald-950 font-medium'
                      : 'text-gray-700 hover:bg-emerald-50 hover:text-emerald-950 font-medium'
                  }`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <span className="truncate pr-2">{opt.label}</span>
                  {opt.count !== undefined && (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-bold transition-colors shrink-0 ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-emerald-100/70 text-emerald-800'
                      }`}
                    >
                      {opt.count}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default CustomDropdown;
