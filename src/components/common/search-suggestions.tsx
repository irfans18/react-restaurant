import { Search, Utensils } from 'lucide-react'
import type { Restaurant, MenuItem } from '@models'

type SearchSuggestion = {
  type: 'restaurant' | 'menu'
  restaurant: Restaurant
  menu?: MenuItem
  text: string
}

type SearchSuggestionsProps = {
  suggestions: SearchSuggestion[]
  selectedIndex: number
  onSelect: (suggestion: SearchSuggestion) => void
}

export const SearchSuggestions = ({ suggestions, selectedIndex, onSelect }: SearchSuggestionsProps) => {
  const handleSelect = (suggestion: SearchSuggestion) => {
    onSelect(suggestion)
  }

  if (suggestions.length === 0) {
    return null
  }

  return (
    <div className="absolute top-full z-50 mt-2 w-full max-w-2xl rounded-2xl border border-neutral-200 bg-white shadow-lg">
      <div className="max-h-96 overflow-y-auto">
        {suggestions.map((suggestion, index) => (
          <button
            key={`${suggestion.type}-${suggestion.restaurant.id}-${suggestion.menu?.id ?? index}`}
            onClick={() => handleSelect(suggestion)}
            className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
              index === selectedIndex ? 'bg-primary-100 text-white' : 'hover:bg-neutral-50'
            }`}
          >
            {suggestion.type === 'restaurant' ? (
              <Search
                className={`h-5 w-5 shrink-0 ${
                  index === selectedIndex ? 'text-white' : 'text-neutral-400'
                }`}
              />
            ) : (
              <Utensils
                className={`h-5 w-5 shrink-0 ${
                  index === selectedIndex ? 'text-white' : 'text-neutral-400'
                }`}
              />
            )}
            <div className="flex-1 min-w-0">
              <p
                className={`font-medium truncate ${
                  index === selectedIndex ? 'text-white' : 'text-neutral-900'
                }`}
              >
                {suggestion.text}
              </p>
              {suggestion.type === 'menu' && (
                <p
                  className={`text-sm truncate ${
                    index === selectedIndex ? 'text-white/80' : 'text-neutral-500'
                  }`}
                >
                  {suggestion.restaurant.name}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

