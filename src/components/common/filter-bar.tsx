import { useFilters } from '@context/filter-context'
import { Input } from '@components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select'
import { Button } from '@components/ui/button'

export const FilterBar = () => {
  const { search, rating, sort, updateFilter, resetFilters } = useFilters()

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-soft md:flex-row md:items-center">
      <Input
        placeholder="Search restaurant or cuisine"
        value={search}
        onChange={(event) => updateFilter('search', event.target.value)}
      />
      <Select value={rating?.toString() ?? 'all'} onValueChange={(value) => updateFilter('rating', value === 'all' ? null : Number(value))}>
        <SelectTrigger className="md:w-40">
          <SelectValue placeholder="Rating" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All ratings</SelectItem>
          {[5, 4, 3].map((value) => (
            <SelectItem key={value} value={value.toString()}>
              {value}+ stars
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={sort} onValueChange={(value) => updateFilter('sort', value as typeof sort)}>
        <SelectTrigger className="md:w-48">
          <SelectValue placeholder="Sort" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="recommended">Recommended</SelectItem>
          <SelectItem value="rating">Top rated</SelectItem>
          <SelectItem value="price_low">Price: Low to High</SelectItem>
          <SelectItem value="price_high">Price: High to Low</SelectItem>
        </SelectContent>
      </Select>
      <Button variant="outline" onClick={resetFilters} className="md:ml-auto">
        Reset
      </Button>
    </div>
  )
}
