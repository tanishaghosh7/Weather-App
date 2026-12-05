import { useEffect, useRef, useState } from 'react';
import './SearchBar.css';

const SEARCH_DEBOUNCE_MS = 250;

const SearchBar = ({ onSearch, onUseLocation, locating, loading }) => {
  const [city, setCity] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const resetDropdown = () => {
    setSuggestions([]);
    setIsOpen(false);
    setIsSearching(false);
    setHasFetched(false);
    setActiveIndex(-1);
  };

  useEffect(() => {
    const query = city.trim();
    if (query.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await fetch(
          `http://localhost:5000/api/search?q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error('Search request failed');
        }
        const results = await response.json();
        const list = Array.isArray(results) ? results : [];
        setSuggestions(list);
        setHasFetched(true);
        setIsOpen(true);
        setActiveIndex(-1);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setSuggestions([]);
        setHasFetched(false);
        setIsOpen(false);
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [city]);

  const selectSuggestion = (item) => {
    const query =
      item.lat != null && item.lon != null
        ? `${item.lat},${item.lon}`
        : `${item.name}, ${item.country}`;
    onSearch(query);
    setCity('');
    resetDropdown();
  };

  const handleInputChange = (e) => {
    const nextValue = e.target.value;
    setCity(nextValue);
    if (nextValue.trim().length < 2) {
      resetDropdown();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isOpen && activeIndex >= 0 && suggestions[activeIndex]) {
      selectSuggestion(suggestions[activeIndex]);
      return;
    }
    const trimmed = city.trim();
    if (trimmed) {
      onSearch(trimmed);
      setCity('');
      resetDropdown();
    }
  };

  const handleKeyDown = (e) => {
    if (!isOpen || suggestions.length === 0) {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  const showDropdown =
    isOpen &&
    city.trim().length >= 2 &&
    (isSearching || suggestions.length > 0 || hasFetched);

  return (
    <div className="search-wrapper" ref={wrapperRef}>
      <form className="search-form" onSubmit={handleSubmit} role="search">
        <span className="search-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </span>
        <input
          className="search-input"
          type="text"
          value={city}
          onChange={handleInputChange}
          onFocus={() => {
            if (suggestions.length > 0 || hasFetched) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search city (e.g. Delhi, London, Tokyo)..."
          aria-label="Search city"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls="city-suggestions-listbox"
          aria-activedescendant={
            activeIndex >= 0 ? `city-option-${activeIndex}` : undefined
          }
          autoComplete="off"
          required
        />
        <button
          type="button"
          className="location-btn"
          onClick={onUseLocation}
          disabled={locating || loading}
          title="Use my current location"
          aria-label="Use my current location"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3" />
            <path d="M12 19v3" />
            <path d="M2 12h3" />
            <path d="M19 12h3" />
          </svg>
          <span>{locating ? 'Locating...' : 'My location'}</span>
        </button>
      </form>

      {showDropdown && (
        <ul
          id="city-suggestions-listbox"
          className="suggestions-dropdown"
          role="listbox"
          aria-label="Matching cities"
        >
          {isSearching && suggestions.length === 0 && (
            <li className="suggestion-status">Searching locations...</li>
          )}

          {!isSearching && hasFetched && suggestions.length === 0 && (
            <li className="suggestion-status">No matching cities found</li>
          )}

          {suggestions.map((item, index) => {
            const locationMeta = [item.region, item.country]
              .filter(Boolean)
              .join(', ');
            const isActive = index === activeIndex;

            return (
              <li
                key={item.id ?? `${item.name}-${item.lat}-${item.lon}`}
                id={`city-option-${index}`}
                role="option"
                aria-selected={isActive}
              >
                <button
                  type="button"
                  className={`suggestion-item ${isActive ? 'active' : ''}`}
                  onClick={() => selectSuggestion(item)}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="suggestion-pin" aria-hidden="true">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span className="suggestion-text">
                    <span className="suggestion-name">{item.name}</span>
                    {locationMeta && (
                      <span className="suggestion-meta">{locationMeta}</span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default SearchBar;
