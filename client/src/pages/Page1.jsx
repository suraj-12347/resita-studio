import React from 'react'
import Navbar from '../components/Navbar'
import HeroSection from '../components/HeroSection'
import Categories from '../components/Categories'
import FeaturesSection from '../components/FeaturesSection'
import FeaturedProducts from '../components/storefront/FeaturedProducts'
import SocialMedia from '../components/SocialMedia'
import Testimonials from '../components/Testinomial'
import RasinArtBanner from '../components/RasinArtBanner'
import ResinArtFooter from '../components/Footer'
import Sale from '../components/Sale2'
import OurStory from '../components/OurStory'
import FAQ from '../components/FAQ'

const Page1 = () => {
  return (
     <div className='bg-[var(--ss-bg-color)]'>
      
      <HeroSection/>
      <FeaturesSection/>
         <Sale/>
      <Categories/>
   
      <FeaturedProducts title="Customer favourites" featured />
      <OurStory/>
      <SocialMedia/>
      <Testimonials/>
      <FAQ/>
      <RasinArtBanner/>
      <ResinArtFooter/>
      
    </div>
  )
}

export default Page1
