import {
  Check,
  ChevronDown,
  MapPin,
  Search,
} from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { normalizeSearch } from "../utils/format";

type CapitalComboboxProps = {
  label: string;
  value?: string;
  capitals: string[];
  placeholder: string;
  onChange: (capital?: string) => void;
};

export function CapitalCombobox({
  label,
  value,
  capitals,
  placeholder,
  onChange,
}: CapitalComboboxProps) {
  const id = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState(value ?? "");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setDraft(value ?? "");
  }, [value]);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setDraft(value ?? "");
      }
    };

    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [value]);

  const matches = useMemo(() => {
    const query = normalizeSearch(draft);
    if (!query) return capitals.slice(0, 7);

    return capitals
      .filter((capital) => normalizeSearch(capital).includes(query))
      .sort((first, second) => {
        const firstStarts = normalizeSearch(first).startsWith(query);
        const secondStarts = normalizeSearch(second).startsWith(query);
        if (firstStarts !== secondStarts) return firstStarts ? -1 : 1;
        return first.localeCompare(second, "pt-BR");
      })
      .slice(0, 7);
  }, [capitals, draft]);

  useEffect(() => {
    setActiveIndex(0);
  }, [draft]);

  const select = (capital: string) => {
    setDraft(capital);
    setOpen(false);
    onChange(capital);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.min(index + 1, matches.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && open && matches[activeIndex]) {
      event.preventDefault();
      select(matches[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
      setDraft(value ?? "");
    }
  };

  return (
    <div className="field-group" ref={containerRef}>
      <label htmlFor={id}>{label}</label>
      <div className={`combobox ${open ? "is-open" : ""}`}>
        <MapPin aria-hidden="true" className="field-icon" size={18} />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-activedescendant={
            open && matches[activeIndex]
              ? `${id}-option-${activeIndex}`
              : undefined
          }
          autoComplete="off"
          placeholder={placeholder}
          value={draft}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            const next = event.target.value;
            setDraft(next);
            setOpen(true);
            if (value && next !== value) onChange(undefined);
          }}
          onKeyDown={handleKeyDown}
        />
        {draft ? (
          <Search aria-hidden="true" className="field-action" size={17} />
        ) : (
          <ChevronDown aria-hidden="true" className="field-action" size={18} />
        )}

        {open && (
          <div className="combobox-menu" id={`${id}-listbox`} role="listbox">
            {matches.length > 0 ? (
              matches.map((capital, index) => (
                <button
                  className={index === activeIndex ? "is-active" : ""}
                  id={`${id}-option-${index}`}
                  key={capital}
                  type="button"
                  role="option"
                  aria-selected={capital === value}
                  onPointerDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => select(capital)}
                >
                  <span>{capital}</span>
                  {capital === value && <Check size={16} aria-hidden="true" />}
                </button>
              ))
            ) : (
              <p className="combobox-empty">Nenhuma capital encontrada.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
