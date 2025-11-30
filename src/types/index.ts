export type OrderStatus = 'preparing' | 'on_the_way' | 'delivered' | 'done' | 'cancelled'

export type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type ApiResponse<T> = {
  success: boolean
  message?: string
  data: T
  pagination?: Pagination
}

export type User = {
  id: number
  name: string
  email: string
  phone: string
  createdAt?: string
}

export type Restaurant = {
  id: number
  name: string
  star?: number
  place?: string
  logo?: string
  images?: string[]
  priceRange?: { min: number; max: number }
  reviewCount?: number
  menuCount?: number
  distance?: number
}

export type MenuItem = {
  id: number
  foodName: string
  price: number
  type: 'food' | 'drink' | 'main' | 'side' | 'dessert'
  image?: string
  resto_id?: number
}

export type RestaurantDetail = Restaurant & {
  averageRating?: number
  coordinates?: { lat: number; long: number }
  totalMenus?: number
  totalReviews?: number
  menus?: MenuItem[]
  reviews?: Review[]
  description?: string
}

export type Review = {
  id: number
  star: number
  comment?: string
  createdAt?: string
  updatedAt?: string
  user: Pick<User, 'id' | 'name'>
  transactionId?: string
  restaurantId?: number
}

export type CartMenuItem = {
  id: number
  menu: {
    id: number
    foodName: string
    price: number
    type: string
    image?: string
  }
  quantity: number
  itemTotal: number
}

export type CartRestaurantGroup = {
  restaurant: Pick<Restaurant, 'id' | 'name' | 'logo'>
  items: CartMenuItem[]
  subtotal: number
}

export type CartSummary = {
  totalItems: number
  totalPrice: number
  restaurantCount: number
}

export type CartEnvelope = {
  cart: CartRestaurantGroup[]
  summary: CartSummary
}

export type CheckoutPayload = {
  paymentMethod: string
  deliveryAddress: string
  notes?: string
}

export type OrderItem = {
  menuId: number
  menuName: string
  price: number
  quantity: number
  itemTotal: number
}

export type OrderRestaurantGroup = {
  restaurant: Pick<Restaurant, 'id' | 'name' | 'logo'>
  items: OrderItem[]
  subtotal: number
}

export type Order = {
  id: number
  transactionId: string
  status: OrderStatus
  paymentMethod: string
  pricing: {
    subtotal: number
    serviceFee: number
    deliveryFee: number
    totalPrice: number
  }
  restaurants: OrderRestaurantGroup[]
  createdAt: string
  updatedAt?: string
}

export type LoginPayload = {
  email: string
  password: string
}

export type RegisterPayload = {
  name: string
  email: string
  phone: string
  password: string
}

export type UpdateProfilePayload = {
  name?: string
  phone?: string
  currentPassword?: string
  newPassword?: string
}

export type CartAddPayload = {
  restaurantId: number
  menuId: number
  quantity?: number
}

export type CartUpdatePayload = {
  id: number
  quantity: number
}

export type ReviewPayload = {
  restaurantId: number
  transactionId: string
  star: number
  comment?: string
}
