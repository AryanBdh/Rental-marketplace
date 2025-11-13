import { Star } from "lucide-react"
import { Card, CardContent, CardHeader } from "../components/ui/Card"
import Button from "../components/ui/Button"

const featuredItems = [
  {
    id: 1,
    title: "Tesla Model 3",
    category: "Vehicle",
    price: "$45/day",
    rating: 4.9,
    reviews: 128,
    image: "/luxury-car-tesla.jpg",
  },
  {
    id: 2,
    title: "Modern Apartment",
    category: "Real Estate",
    price: "$1,200/month",
    rating: 4.8,
    reviews: 45,
    image: "/modern-apartment-interior.jpg",
  },
  {
    id: 3,
    title: "Premium Camera Kit",
    category: "Electronics",
    price: "$35/day",
    rating: 4.7,
    reviews: 89,
    image: "/professional-camera.jpg",
  },
  {
    id: 4,
    title: "Dining Room Set",
    category: "Furniture",
    price: "$150/month",
    rating: 4.6,
    reviews: 32,
    image: "/dining-table-chairs.jpg",
  },
]

export function FeaturedRentals() {
  return (
    <section className="py-16 md:py-24 px-4 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-3 text-foreground text-center">Featured Rentals</h2>
          <p className="text-muted-foreground text-center">Discover our most popular and highly-rated rental items</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredItems.map((item) => (
            <Card key={item.id} className="overflow-hidden border-border hover:shadow-lg transition-shadow">
              <div className="relative h-40 bg-muted overflow-hidden">
                <img
                  src={item.image || "/placeholder.svg"}
                  alt={item.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 right-3 bg-primary text-white px-3 py-1 rounded-full text-xs font-semibold">
                  {item.category}
                </div>
              </div>
              <CardHeader className="pb-2">
                <h3 className="font-bold text-lg text-foreground line-clamp-1">{item.title}</h3>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xl font-bold text-primary">{item.price}</p>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-accent text-accent" />
                    <span className="text-sm font-semibold text-foreground">{item.rating}</span>
                    <span className="text-xs text-muted-foreground">({item.reviews})</span>
                  </div>
                </div>
                <Button className="w-full bg-primary hover:bg-secondary text-white">View Details</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
export default FeaturedRentals