import Swiper from 'swiper'
import { EffectCards, EffectCreative, Pagination, Keyboard } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/effect-cards'
import 'swiper/css/effect-creative'
import 'swiper/css/pagination'

const deck = document.querySelector('.swiper-wrapper')
for (const id of [13, 32, 20, 21, 19, 1, 2, 3, 4, 5, 6]) {
  const slide = document.createElement('div')
  slide.className = 'swiper-slide'
  const image = new Image()
  image.src = new URL(`./assets/${id}.jpeg`, import.meta.url).href
  image.alt = 'Illustration by AarzooAly'
  slide.append(image)
  deck.append(slide)
}

new Swiper('.swiper', {
  modules: [EffectCards, EffectCreative, Pagination, Keyboard],
  loop: true,
  grabCursor: true,
  keyboard: { enabled: true },
  speed: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300,
  effect: 'creative',
  centeredSlides: true,
  slidesPerView: 'auto',
  pagination: { el: '.swiper-pagination', clickable: true },
  creativeEffect: {
    prev: { translate: ['-5%', 0, -200], rotate: [0, 100, 0], shadow: true, origin: 'left center' },
    next: { translate: ['5%', 0, -200], rotate: [0, -100, 0], origin: 'right center' }
  },
})
