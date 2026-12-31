import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Star } from 'lucide-react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, EffectFade, Parallax } from 'swiper/modules'
import { Link } from 'react-router-dom'
import 'swiper/css'
import 'swiper/css/effect-fade'
import 'swiper/css/parallax'

const LuxuryHeroSection = () => {
  // Only download a slide's image once it is showing or next in line.
  // Without this, every slide's image downloads on first page load.
  const [loadedSlides, setLoadedSlides] = useState<Set<number>>(() => new Set([0, 1]))
  const markLoaded = (activeIndex: number, total: number) => {
    setLoadedSlides(prev => {
      const next = (activeIndex + 1) % total
      if (prev.has(activeIndex) && prev.has(next)) return prev
      return new Set([...prev, activeIndex, next])
    })
  }

  const slides: Array<{
    id: number
    title?: string
    titleHighlight?: string
    subtitle?: string
    /** Prices here are typed by hand: update them when product prices change */
    description?: string
    image?: string
    /**
     * Desktop split-screen panel: 'photo' fills the panel, 'cover' fits the whole photo over a blurred copy,
     * 'cutout' sits on a gold background. `position` is the CSS object-position for 'photo'.
     */
    panel: { image: string; alt: string; style: 'photo' | 'cover' | 'cutout'; position?: string }
    buttonText?: string
    /** On phones, show `mobileImage` behind the text instead of an inline image */
    fullscreen?: boolean
    mobileImage?: string
    mobileSize?: string
    mobilePosition?: string
    type?: string
    features?: Array<{ id: number; icon: React.ReactNode; text: string }>
  }> = [
    {
      id: 1,
      title: 'SnP BRAND',
      titleHighlight: 'Step',
      subtitle: "With Style",
      description: 'Handmade in Ghana, from ₵150. Free pickup at Legon and KNUST.',
      image: '/images/SnPimage-1000.webp',
      panel: { image: '/images/SnPimage-trimmed.webp', alt: 'SnP Brand green cross-strap slippers', style: 'cutout' },
      buttonText: 'SHOP NOW',
      // features: [
      //   { id: 1, icon: <Star className="w-6 h-6" />, text: 'Premium Quality' },
      // { id: 2, icon: <Shield className="w-6 h-6" />, text: 'Comfortable Fit' },
      // { id: 3, icon: <Truck className="w-6 h-6" />, text: 'Fast Delivery' }
      // ]
    },
    {
      id: 2,
      fullscreen: true,
      panel: { image: '/images/OutfitSet-1125.webp', alt: 'White, black and brown ribbed tops with matching leather cross-strap slippers', style: 'photo', position: '50% 88%' },
      mobileImage: '/images/OutfitSet-mobile.webp',
      mobileSize: '100% auto',
      // Slides the photo up on short phones so the slippers stay above the text
      mobilePosition: '50% min(0px, calc((100vh - 844px) * 0.6))',
      // title: 'SnP BRAND',
      titleHighlight: 'Complete',
      subtitle: "Your Look",
      description: 'Top and slippers, ₵430 for both.',
      buttonText: 'SHOP NOW',
    },
    {
      id: 3,
      fullscreen: true,
      title: 'SnP BRAND',
      titleHighlight: 'Premium',
      subtitle: "WALK DON'T HIDE",
      description: 'Handmade slippers, ₵180. Tops, ₵250.',
      panel: { image: '/images/SlippersBg-1920.webp', alt: 'Cream and black woven cross-strap slippers', style: 'photo', position: '50% 38%' },
      mobileImage: '/images/Background2-1080.webp',
      // Sized and shifted up so the face clears the text on short screens
      mobileSize: '125% auto',
      mobilePosition: '50% -50px',
      buttonText: 'SHOP NOW',
      // features: [
      //   { id: 1, icon: <Star className="w-6 h-6" />, text: 'Premium Quality' },
      // { id: 2, icon: <Shield className="w-6 h-6" />, text: 'Comfortable Fit' },
      // { id: 3, icon: <Truck className="w-6 h-6" />, text: 'Fast Delivery' }
      // ]
    },
    {
      id: 4,
      fullscreen: true,
      title: 'SnP BRAND',
      titleHighlight: 'SLIDES',
      subtitle: "One pair. Every plan.",
      description: 'From lectures to linking up.',
      panel: { image: '/images/FeetBackground-1920.webp', alt: 'Woven slipper worn on a wooden stool', style: 'photo', position: '50% 25%' },
      mobileImage: '/images/FeetBackground-1920.webp',
      // Keeps the whole slipper in frame, above the text
      mobileSize: '138% auto',
      mobilePosition: '31% -60px',
      buttonText: 'SHOP NOW',
      features: [
        { id: 1, icon: <Star className="w-6 h-6" />, text: 'Premium Quality' },
        // { id: 2, icon: <Shield className="w-6 h-6" />, text: 'Comfortable Fit' },
        // { id: 3, icon: <Truck className="w-6 h-6" />, text: 'Fast Delivery' }
      ]
    }

  ]

  return (
    <section className="luxury-hero-section relative min-h-screen  ">
      <div className="main-swiper  min-h-screen overflow-hidden ">
        <div className="relative z-10">
          <Swiper
            modules={[Autoplay, EffectFade, Parallax]}
            spaceBetween={0}
            slidesPerView={1}
            effect="fade"
            parallax={true}
            fadeEffect={{ crossFade: true }}
            autoplay={{
              delay: 6000,
              disableOnInteraction: false,
            }}
            className="main-swiper w-full relative"
            onSlideChange={(swiper) => markLoaded(swiper.realIndex, slides.length)}
          >
            {slides.map((slide, index) => (
              <SwiperSlide key={slide.id} className="lg:!h-auto">
                {slide.type === 'outfit' ? (
                  // Outfit Slide - Enhanced with better mobile support
                  <div className="bg-gradient-to-br from-primary-50  via-amber-50 to-orange-50 flex items-center py-4 md:py-6 overflow-hidden">
                    <div className="container mx-auto px-4">
                      {/* Title Section */}
                      <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-center mb-2 md:mb-3"
                      >
                        <motion.h2
                          className="text-3xl sm:text-4xl md:text-6xl font-bold uppercase tracking-wider mb-2"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{
                            duration: 0.8,
                            delay: 0.2,
                            type: "spring",
                            stiffness: 100
                          }}
                        >
                          <motion.span
                            className="text-black"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                          >
                            {slide.title}
                          </motion.span>{' '}
                          <motion.span
                            className="text-primary-500"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.5 }}
                            whileHover={{ scale: 1.1, rotate: 2 }}
                          >
                            {slide.titleHighlight}
                          </motion.span>
                        </motion.h2>
                        <motion.h1
                          className="text-4xl sm:text-5xl md:text-7xl font-black text-black mb-3 md:mb-4"
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{
                            duration: 1,
                            delay: 0.4,
                            type: "spring",
                            stiffness: 120
                          }}
                        >
                          {(slide.subtitle || '').split(' ').map((word, index) => (
                            <motion.span
                              key={index}
                              initial={{ opacity: 0, y: 50 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.6,
                                delay: 0.6 + (index * 0.1),
                                type: "spring",
                                stiffness: 120
                              }}
                              className="inline-block mr-2 md:mr-3"
                            >
                              {word}
                            </motion.span>
                          ))}
                        </motion.h1>
                        <motion.p
                          className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto px-4"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.8, delay: 0.8 }}
                        >
                          {slide.description}
                        </motion.p>
                      </motion.div>

                      {/* Animated Outfit Items */}
                      <div className="flex justify-center items-center mb-3 md:mb-4">
                        <div className="relative flex flex-col items-center -space-y-12 md:-space-y-16 w-full max-w-[280px] sm:max-w-sm md:max-w-md px-2">

                          {/* Background decorative elements */}
                          <motion.div
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 0.1, scale: 1 }}
                            transition={{ duration: 1.5, delay: 0.5 }}
                            className="absolute -top-10 -right-10 w-32 h-32 md:w-40 md:h-40 bg-primary-500 rounded-full blur-3xl pointer-events-none"
                          />
                          <motion.div
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 0.1, scale: 1 }}
                            transition={{ duration: 1.5, delay: 0.8 }}
                            className="absolute -bottom-10 -left-10 w-32 h-32 md:w-40 md:h-40 bg-black rounded-full blur-3xl pointer-events-none"
                          />

                          {/* Shirt - Top */}
                          <motion.div
                            initial={{ y: -200, opacity: 0, rotate: -10 }}
                            animate={{ y: 0, opacity: 1, rotate: 0 }}
                            transition={{
                              duration: 0.8,
                              delay: 1,
                              ease: [0.6, 0.05, 0.01, 0.9],
                              type: "spring",
                              stiffness: 100,
                              damping: 15
                            }}
                            whileHover={{
                              scale: 1.05,
                              rotate: 2,
                              filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.3))"
                            }}
                            className="relative w-full"
                          >
                            <img
                              src="/images/BlackZipup1.png"
                              alt="Premium Shirt"
                              className="w-full h-full object-contain"
                              loading="lazy"
                            />
                            <motion.div
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 1.8, duration: 0.5 }}
                              className="absolute top-2 left-2 md:top-4 md:left-4 bg-black/70 text-white px-3 py-1.5 md:px-4 md:py-2 rounded-full text-[10px] md:text-sm font-medium shadow-lg"
                            >
                              Premium Apparel
                            </motion.div>
                          </motion.div>

                          {/* Shorts - Middle */}
                          <motion.div
                            initial={{ x: -300, opacity: 0, scale: 0.8, rotate: -15 }}
                            animate={{ x: 0, opacity: 1, scale: 1, rotate: 0 }}
                            transition={{
                              duration: 0.8,
                              delay: 1.3,
                              ease: [0.6, 0.05, 0.01, 0.9],
                              type: "spring",
                              stiffness: 120
                            }}
                            whileHover={{
                              scale: 1.05,
                              rotate: -2,
                              filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.3))"
                            }}
                            className="relative w-4/5"
                          >
                            <img
                              src="/images/Shorts.png"
                              alt="Stylish Shorts"
                              className="w-full h-full object-contain"
                              loading="lazy"
                            />
                            <motion.div
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 2.1, duration: 0.5, type: "spring" }}
                              className="absolute top-2 left-2 md:top-4 md:left-4 bg-primary-500/90 text-black px-3 py-1.5 md:px-4 md:py-2 rounded-full text-[10px] md:text-sm font-medium shadow-lg"
                            >
                              Stylish Comfort
                            </motion.div>
                          </motion.div>

                          {/* Slippers - Bottom */}
                          <motion.div
                            initial={{ y: 250, opacity: 0, scale: 0.8 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            transition={{
                              duration: 1,
                              delay: 1.6,
                              type: "spring",
                              stiffness: 200,
                              damping: 15
                            }}
                            whileHover={{
                              scale: 1.08,
                              rotate: 3,
                              filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.3))"
                            }}
                            className="relative w-3/5"
                          >
                            <img
                              src="/images/BrownLeather1.png"
                              alt="Signature Slippers"
                              className="w-full h-full object-contain"
                              loading="lazy"
                            />
                            <motion.div
                              initial={{ opacity: 0, scale: 0.8, y: 20 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              transition={{ delay: 2.4, duration: 0.5, type: "spring" }}
                              className="absolute bottom-2 left-2 md:bottom-4 md:left-4 bg-white/90 text-black px-3 py-1.5 md:px-4 md:py-2 rounded-full text-[10px] md:text-sm font-medium shadow-lg"
                            >
                              Signature Slippers
                            </motion.div>
                          </motion.div>
                        </div>
                      </div>

                      {/* CTA Button */}
                      <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 2.6 }}
                        className="text-center"
                      >
                        <Link to="/shop">
                          <motion.button
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            transition={{
                              duration: 0.5,
                              delay: 2.8,
                              type: "spring",
                              stiffness: 200
                            }}
                            whileHover={{
                              scale: 1.05,
                              boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
                              y: -2
                            }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-black text-white px-6 py-3 md:px-8 md:py-4 font-bold text-base md:text-lg uppercase tracking-wider inline-flex items-center justify-center space-x-2 shadow-2xl transition-all duration-300 rounded-sm"
                          >
                            <motion.span
                              className="mr-2"
                              whileHover={{ x: 5 }}
                              transition={{ duration: 0.2 }}
                            >
                              {slide.buttonText}
                            </motion.span>
                            <motion.div
                              whileHover={{ x: 5, rotate: 15 }}
                              transition={{ duration: 0.2 }}
                            >
                              <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                            </motion.div>
                          </motion.button>
                        </Link>
                      </motion.div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Regular Slide */}
                    {/* Phones: the photo fills the slide, fading to black behind the text at the bottom.
                        !absolute is needed because index.css makes direct children of a slide position: relative. */}
                    {slide.fullscreen && (
                      <>
                        <div
                          className="lg:hidden !absolute inset-0 bg-black bg-no-repeat"
                          style={{
                            backgroundImage: loadedSlides.has(index) ? `url(${slide.mobileImage})` : undefined,
                            backgroundSize: slide.mobileSize || 'cover',
                            backgroundPosition: slide.mobilePosition || 'center'
                          }}
                        />
                        <div className="lg:hidden !absolute inset-0 bg-gradient-to-t from-black from-30% via-black/60 via-50% to-transparent to-75% pointer-events-none" />
                      </>
                    )}
                    {/* Desktop split screen: the header covers the top 1.5rem of the slide, so centre within what is visible */}
                    <div className={`hidden lg:block !absolute inset-y-0 !left-1/2 !w-1/2 overflow-hidden ${slide.panel.style === 'cutout' ? 'bg-gradient-to-br from-primary-50 to-primary-200' : 'bg-gray-900'}`}>
                      {slide.panel.style === 'cover' && loadedSlides.has(index) && (
                        <img
                          src={slide.panel.image}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-70"
                        />
                      )}
                      {slide.panel.style === 'photo' ? (
                        <img
                          src={loadedSlides.has(index) ? slide.panel.image : undefined}
                          alt={slide.panel.alt}
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover"
                          style={{ objectPosition: slide.panel.position }}
                        />
                      ) : (
                      <motion.div
                        initial={{ opacity: 0, x: 100, scale: 0.8 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ duration: 1.2, delay: 0.3 }}
                        className="absolute inset-x-0 top-6 h-[calc(100vh-6.5rem)] flex items-center justify-center"
                      >
                        <img
                          src={loadedSlides.has(index) ? slide.panel.image : undefined}
                          alt={slide.panel.alt}
                          fetchPriority={index === 0 ? 'high' : 'auto'}
                          decoding="async"
                          className={slide.panel.style === 'cutout' ? 'h-3/5 max-h-[500px] object-contain drop-shadow-2xl' : 'w-full h-full object-contain'}
                        />
                      </motion.div>
                      )}
                    </div>
                    <div className={`flex flex-col lg:flex-row items-center lg:!items-start lg:!min-h-screen lg:!p-0 ${slide.id === 1 ? 'py-2' : slide.fullscreen ? 'min-h-screen pb-24' : 'min-h-screen pt-12 pb-4'} relative z-30 ${slide.fullscreen ? 'justify-end lg:justify-center' : 'justify-center'}`}>
                      {/* Image */}
                      {!slide.fullscreen && (
                        <motion.div
                          initial={{ opacity: 0, x: 100, scale: 0.8 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          transition={{ duration: 1.2, delay: 0.3 }}
                          className={`w-full px-4 z-20 relative order-1 lg:hidden ${slide.id === 1 ? 'ml-8 -mt-12' : ''}`}
                        >
                          <div className="relative">
                            <div className="circle-image-wrapper mx-auto relative z-10">
                              <img
                                src={loadedSlides.has(index) ? slide.image : undefined}
                                alt={slide.panel.alt}
                                fetchPriority={index === 0 ? 'high' : 'auto'}
                                decoding="async"
                                className="circle-image relative z-10 object-contain max-h-[500px] mx-auto"
                              />
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* Content */}
                      <motion.div
                        initial={{ opacity: 0, x: -100 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 1.2, delay: 0.5 }}
                        className={`w-full lg:container lg:!mx-auto lg:!mt-0 lg:!px-4 lg:!pt-6 lg:!text-left lg:h-[calc(100vh-5rem)] lg:!flex lg:items-center px-4 z-50 relative order-2 lg:order-1 ${slide.id === 1 ? 'ml-4 -mt-10' : 'text-center'}`}
                      >
                        <div className={`max-w-2xl relative z-50 hero-content lg:w-1/2 lg:!max-w-none lg:pr-8 ${slide.fullscreen ? 'max-lg:mx-auto max-lg:text-white' : ''}`}>

                          {/* Title */}
                          <motion.div
                            initial={{ opacity: 0, y: 50, scale: 0.8 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{
                              duration: 1.2,
                              delay: 0.3,
                              type: "spring",
                              stiffness: 100,
                              damping: 15
                            }}
                            className={`${slide.fullscreen ? 'lg:text-black 2xl:text-6xl' : 'text-black xl:text-6xl'} text-5xl font-bold uppercase tracking-wider mb-2 hero-subtitle`}
                          >
                            <motion.span
                              initial={{ opacity: 0, x: -30 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.8, delay: 0.5 }}
                            >
                              {slide.title}{' '}
                            </motion.span>
                            <motion.span
                              className="text-primary-500"
                              initial={{ opacity: 0, x: 30, scale: 0.5 }}
                              animate={{ opacity: 1, x: 0, scale: 1 }}
                              transition={{
                                duration: 1,
                                delay: 0.8,
                                type: "spring",
                                stiffness: 120
                              }}
                              whileHover={{ scale: 1.1, rotate: 2 }}
                            >
                              {slide.titleHighlight}
                            </motion.span>
                          </motion.div>

                          {/* Tagline */}
                          <motion.div
                            initial={{ opacity: 0, y: 60, rotateX: -90 }}
                            animate={{ opacity: 1, y: 0, rotateX: 0 }}
                            transition={{
                              duration: 1.5,
                              delay: 0.7,
                              type: "spring",
                              stiffness: 80,
                              damping: 20
                            }}
                            className="mb-6 hero-title"
                          >
                            <motion.h1
                              className={`text-5xl lg:text-7xl font-black leading-tight text-black ${slide.fullscreen ? 'max-lg:text-white 2xl:text-8xl' : 'xl:text-8xl'} hero-text`}
                              initial={{ opacity: 0, scale: 0.5 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{
                                duration: 1.2,
                                delay: 1,
                                type: "spring",
                                stiffness: 100
                              }}
                              whileHover={{
                                scale: 1.05,
                                textShadow: "0 0 20px rgba(0,0,0,0.3)"
                              }}
                            >
                              {(slide.subtitle || '').split(' ').map((word, index) => (
                                <motion.span
                                  key={index}
                                  initial={{ opacity: 0, y: 50 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{
                                    duration: 0.8,
                                    delay: 1.2 + (index * 0.1),
                                    type: "spring",
                                    stiffness: 120
                                  }}
                                  className="inline-block mr-4"
                                >
                                  {word}
                                </motion.span>
                              ))}
                            </motion.h1>
                          </motion.div>

                          {/* Description */}
                          <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 1,
                              delay: 1.5,
                              type: "spring",
                              stiffness: 100
                            }}
                            className="mb-4 hero-description -mt-2"
                          >
                            <motion.div
                              className={`w-16 h-px bg-gray-300 mb-4 ${slide.fullscreen ? 'max-lg:mx-auto' : ''}`}
                              initial={{ width: 0 }}
                              animate={{ width: 64 }}
                              transition={{ duration: 1, delay: 1.8 }}
                            ></motion.div>
                            <motion.p
                              className={`text-lg leading-relaxed max-w-lg text-gray-700 ${slide.fullscreen ? 'max-lg:text-white max-lg:mx-auto' : ''}`}
                              initial={{ opacity: 0, y: 30 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 1.2,
                                delay: 2,
                                type: "spring",
                                stiffness: 80
                              }}
                              whileHover={{ scale: 1.02 }}
                            >
                              {slide.description}
                            </motion.p>
                          </motion.div>

                          {/* CTA Button */}
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              duration: 1,
                              delay: 2.2,
                              type: "spring",
                              stiffness: 120
                            }}
                            className="hero-buttons mb-8"
                          >
                            <Link to="/shop">
                              <motion.button
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 2.5 }}
                                whileHover={{
                                  scale: 1.05,
                                  boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
                                  y: -2
                                }}
                                whileTap={{ scale: 0.95 }}
                                className={`bg-black text-white ${slide.fullscreen ? 'max-lg:!bg-primary-500 max-lg:!text-black' : ''} px-8 py-4 font-bold text-lg uppercase tracking-wider inline-flex items-center justify-center space-x-2 shadow-2xl transition-all duration-300`}
                              >
                                <motion.span
                                  className="mr-2"
                                  whileHover={{ x: 5 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  {slide.buttonText}
                                </motion.span>
                                <motion.div
                                  whileHover={{ x: 5, rotate: 15 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <ArrowRight className="w-5 h-5" />
                                </motion.div>
                              </motion.button>
                            </Link>
                          </motion.div>

                          {/* Features row */}
                          <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 1.5 }}
                            className={`grid grid-cols-1 sm:grid-cols-3 gap-6 ${slide.fullscreen ? 'max-lg:hidden' : ''}`}
                          >
                            {slide.features?.map((feature) => (
                              <div key={feature.id} className="flex items-center space-x-3">
                                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-primary-100 text-primary-600">
                                  {feature.icon}
                                </div>
                                <span className="font-medium text-gray-800">{feature.text}</span>
                              </div>
                            ))}
                          </motion.div>
                        </div>
                      </motion.div>
                    </div>
                  </>
                )}
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Floating Action Buttons
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 2 }}
        className="fixed bottom-8 right-8 z-50 flex flex-col space-y-4"
      >
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="w-16 h-16 bg-black text-white rounded-full shadow-2xl flex items-center justify-center"
        >
          <Truck className="w-6 h-6" />
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="w-16 h-16 bg-gray-800 text-white rounded-full shadow-2xl flex items-center justify-center"
        >
          <Shield className="w-6 h-6" />
        </motion.button>
      </motion.div> */}

        {/* Scroll Indicator
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 3 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-40"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 border-2 border-gray-400 rounded-full flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-1 h-3 bg-gray-600 rounded-full mt-2"
          />
    //     </motion.div> */}
        {/* //   </motion.div> */}
      </div>  {/* Main Content */}

    </section>
  )
}

export default LuxuryHeroSection
