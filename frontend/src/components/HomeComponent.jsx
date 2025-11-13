import React from 'react'
import HeaderComponent from './HeaderComponent'
import HeroSection from './HeroSection'
import { CategoryCards } from './CategoriesComponent'
import FeaturedRentals from './FeaturedComponent'

function HomeComponent() {
  return (
    <div>
        <HeaderComponent />
        <HeroSection />
        <FeaturedRentals />
        <CategoryCards />
    </div>
  )
}

export default HomeComponent
