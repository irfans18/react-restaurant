import { UtensilsCrossed, MapPin, Percent, Trophy, Bike, Utensils } from 'lucide-react'

type Category = {
  id: string
  label: string
  icon: React.ReactNode
}

const categories: Category[] = [
  { id: 'all', label: 'All Restaurant', icon: <UtensilsCrossed className="h-6 w-6" /> },
  { id: 'nearby', label: 'Nearby', icon: <MapPin className="h-6 w-6" /> },
  { id: 'discount', label: 'Discount', icon: <Percent className="h-6 w-6" /> },
  { id: 'bestseller', label: 'Best Seller', icon: <Trophy className="h-6 w-6" /> },
  { id: 'delivery', label: 'Delivery', icon: <Bike className="h-6 w-6" /> },
  { id: 'lunch', label: 'Lunch', icon: <Utensils className="h-6 w-6" /> },
]

type CategoryFilterProps = {
  selectedCategory?: string
  onCategoryChange?: (categoryId: string) => void
}

export const CategoryFilter = ({ selectedCategory, onCategoryChange }: CategoryFilterProps) => {
  return (
    <div className="flex justify-center gap-4 overflow-x-auto pb-4">
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onCategoryChange?.(category.id)}
          className={`flex min-w-[100px] flex-col items-center justify-center gap-2 rounded-full p-4 transition-colors ${
            selectedCategory === category.id
              ? 'bg-primary-100 text-white'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
          }`}
        >
          <div className={selectedCategory === category.id ? 'text-white' : 'text-primary-100'}>
            {category.icon}
          </div>
          <span className="text-xs font-medium">{category.label}</span>
        </button>
      ))}
    </div>
  )
}

