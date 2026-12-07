import React from 'react'
import MobileNav from '../components/MobileNab'
import HeroSection from '../components/HeroSection'
import MobileHero from '../components/MobileHero'
import MobileHeader from '../components/MobileHeader'
import Categories from '../components/Categories2'
import { Search } from 'lucide-react'
import SearchBar from '../components/Searchbar'
import FeaturedProducts from '../components/storefront/FeaturedProducts'
import Sale from '../components/Sale'

const Page2 = () => {
  return (
    <div className="min-h-screen  ">
  <MobileHeader />
  {/* <MobileNav /> */}
  {/* <HeroSection /> */}
  <MobileHero/>
  {/* <SearchBar/> */}
  <Categories/>
 
  <Sale/>
  <FeaturedProducts title="Explore our creations" />
  
  
  
</div>
  )
}

export default Page2
