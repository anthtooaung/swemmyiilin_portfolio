import { useEffect } from 'react'

/** Only target content without an existing entrance or accordion animation. */
export function useContentMotion() {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const targets = [...document.querySelectorAll<HTMLElement>([
      '.approach-heading > *', '.approach-interactive', '.approach-commitment', '.work-intro > *',
      '.work-entry', '.experience-header', '.experience-column-heading',
      '.experience-education > h3', '.experience-education li',
      '.footer-introduction', '.footer-links > div',
    ].join(','))]
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.remove('reveal-pending')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0, rootMargin: '0px 0px -24px 0px' })
    targets.forEach(target => {
      // Above-the-fold content stays immediately readable.
      if (!motion.matches && target.getBoundingClientRect().top >= innerHeight) {
        target.classList.add('content-reveal', 'reveal-pending')
        observer.observe(target)
      }
    })
    const revealAll = () => {
      if (motion.matches) targets.forEach(target => target.classList.remove('reveal-pending'))
    }
    motion.addEventListener('change', revealAll)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', revealAll)
      targets.forEach(target => target.classList.remove('content-reveal', 'reveal-pending'))
    }
  }, [])

  useEffect(() => {
    const images = [...document.querySelectorAll<HTMLImageElement>('main img, .brand-avatar img')]
    const cleanups = images.map(image => {
      const done = () => image.classList.remove('image-loading')
      if (!image.complete) image.classList.add('image-loading')
      image.addEventListener('load', done)
      image.addEventListener('error', done)
      return () => {
        done()
        image.removeEventListener('load', done)
        image.removeEventListener('error', done)
      }
    })
    return () => cleanups.forEach(cleanup => cleanup())
  }, [])
}
