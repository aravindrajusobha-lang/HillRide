import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import './App.css'
import './Features.css'
import arakuValleyHero from './assets/araku-valley-hero.jpg'
import arakuSunsetRoute from './assets/araku-sunset-route.jpg'
import arakuRoadClouds from './assets/araku-road-clouds.jpeg'
import paderuRoad from './assets/paderu-road.jpeg'
import borraCanopy from './assets/borra-canopy.jpeg'

const initialBikes = [
  { id: 'bike-1', name: 'Honda Activa 6G', cc: 110, mileage: 45, type: 'Scooter', price: 699, location: 'Araku', rating: '4.8', image: 'photo-1702355053223-647f7a1077a0', tag: 'Easy rides', available: true },
  { id: 'bike-2', name: 'TVS Jupiter 125', cc: 125, mileage: 50, type: 'Scooter', price: 749, location: 'Paderu', rating: '4.8', image: null, tag: 'Top rated', available: true },
  { id: 'bike-3', name: 'Suzuki Access 125', cc: 125, mileage: 48, type: 'Scooter', price: 749, location: 'Araku', rating: '4.7', image: 'photo-1689085383853-e6d663baec5b', tag: '', available: true },
  { id: 'bike-4', name: 'Yamaha FZ-S FI', cc: 149, mileage: 46, type: 'Street', price: 999, location: 'Paderu', rating: '4.9', image: 'photo-1551755462-67163ab08060', tag: 'Popular', available: true },
  { id: 'bike-5', name: 'Honda Dio 125', cc: 125, mileage: 48, type: 'Scooter', price: 749, location: 'Araku', rating: '4.8', image: 'photo-1781929015245-97ff3ad2fedb', tag: '', available: true },
  { id: 'bike-6', name: 'TVS Ntorq 125', cc: 125, mileage: 45, type: 'Scooter', price: 799, location: 'Paderu', rating: '4.8', image: 'photo-1563861329751-32c93d0d1cf6', tag: 'City pick', available: true },
  { id: 'bike-7', name: 'TVS Raider 125', cc: 125, mileage: 55, type: 'Street', price: 799, location: 'Araku', rating: '4.8', image: 'photo-1693321693576-9cc424b521b4', tag: '', available: true },
  { id: 'bike-8', name: 'Bajaj Pulsar N160', cc: 160, mileage: 44, type: 'Street', price: 999, location: 'Paderu', rating: '4.8', image: 'photo-1558981806-ec527fa84c39', tag: 'Great value', available: true },
  { id: 'bike-9', name: 'Yamaha RayZR 125', cc: 125, mileage: 50, type: 'Scooter', price: 749, location: 'Araku', rating: '4.7', image: 'photo-1777178800222-ca7ffb01b308', tag: '', available: true },
  { id: 'bike-10', name: 'TVS Apache RTR 200 4V', cc: 197, mileage: 40, type: 'Street', price: 1199, location: 'Paderu', rating: '4.7', image: 'photo-1655650012949-df7068479913', tag: '', available: true },
  { id: 'bike-11', name: 'Bajaj Pulsar 220F', cc: 220, mileage: 38, type: 'Sport', price: 1299, location: 'Araku', rating: '4.8', image: 'photo-1701837272337-9685da1b7e50', tag: '', available: true },
  { id: 'bike-12', name: 'Royal Enfield Hunter 350', cc: 349, mileage: 36, type: 'Cruiser', price: 1599, location: 'Paderu', rating: '4.9', image: 'photo-1655179552613-4532b003cd50', tag: 'Popular', available: true },
  { id: 'bike-13', name: 'Royal Enfield Classic 350', cc: 349, mileage: 35, type: 'Cruiser', price: 1699, location: 'Araku', rating: '4.9', image: 'photo-1714224287863-76a311e2dd5b', tag: '', available: true },
  { id: 'bike-14', name: 'Royal Enfield Himalayan 450', cc: 452, mileage: 30, type: 'Adventure', price: 2299, location: 'Paderu', rating: '4.9', image: 'photo-1728415296849-4747a83b5112', tag: 'Hill ready', available: true },
  { id: 'bike-15', name: 'Royal Enfield Interceptor 650', cc: 648, mileage: 25, type: 'Cruiser', price: 2799, location: 'Araku', rating: '4.9', image: 'photo-1726392935187-f48f039092f2', tag: '', available: true },
  { id: 'bike-16', name: 'KTM Duke 250', cc: 248, mileage: 35, type: 'Sport', price: 1499, location: 'Paderu', rating: '4.8', image: 'photo-1597338588792-cd962740519d', tag: '', available: true },
]
const routePage = () => ({ '/customer': 'home', '/customer/register': 'register', '/bikes': 'bikes', '/owner': 'owner', '/rider': 'rider', '/admin': 'admin' }[window.location.pathname] || 'home')
const defaultSearchDate = () => {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
const readBikeSearchFromUrl = () => {
  const params = new URLSearchParams(window.location.search)
  const date = params.get('date') || ''
  const parsedDate = new Date(`${date}T00:00:00.000Z`)
  const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date
  return {
    location: params.get('location') || '',
    date: isValidDate ? date : defaultSearchDate(),
    type: params.get('type') === 'rider' ? 'rider' : 'self',
  }
}
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const readBikes = () => {
  const saved = read('hillride-bikes', null)
  if (!Array.isArray(saved)) return initialBikes
  return [...initialBikes, ...saved.filter((bike) => !initialBikes.some((seed) => seed.id === bike.id))]
}
const money = (value) => `₹${Number(value).toLocaleString('en-IN')}`
const photo = (id, width = 700) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`
const matchesBikeType = (bike, name) => name === 'Commuter'
  ? bike.type === 'Commuter' || (bike.type === 'Street' && bike.cc <= 160)
  : bike.type === name
const bikePaintOptions = [
  { name: 'Magenta satin', hex: '#782956', deep: '#37152d', swatch: '#a54078', filter: 'sepia(.3) saturate(1.5) hue-rotate(275deg)' },
  { name: 'Deep sapphire', hex: '#033878', deep: '#071b3e', swatch: '#2269b8', filter: 'saturate(1.35) hue-rotate(175deg)' },
  { name: 'Cocoa copper', hex: '#593429', deep: '#2b1a18', swatch: '#ad6542', filter: 'sepia(.55) saturate(1.55) hue-rotate(335deg)' },
  { name: 'Violet pearl', hex: '#5b44a7', deep: '#2b2059', swatch: '#7959bc', filter: 'saturate(1.4) hue-rotate(225deg)' },
]
const isMockAvailable = (bike, date, rideMode) => {
  const day = Number(String(date || '').replace(/\D/g, '')) || 0
  const bikeIndex = Number(String(bike.id).match(/\d+$/)?.[0] || 0)
  return (bikeIndex + day + (rideMode === 'rider' ? 1 : 0)) % 4 !== 0
}
const filterAvailableBikes = (bikes, { location = '', searchText = '', date, rideMode, bikeType = 'all' }) => {
  if (!Array.isArray(bikes)) return []
  const normalizedLocation = location.toLowerCase()
  const normalizedSearch = searchText.toLowerCase()
  return bikes.filter((bike) => {
    const matchesLocation = !normalizedLocation || String(bike.location || '').toLowerCase().includes(normalizedLocation)
    const matchesSearch = !normalizedSearch || `${bike.name} ${bike.type} ${bike.location}`.toLowerCase().includes(normalizedSearch)
    const matchesType = bikeType === 'all' || matchesBikeType(bike, bikeType)
    return bike.available && matchesLocation && matchesSearch && matchesType && isMockAvailable(bike, date, rideMode)
  })
}
const getBikePaintOptions = (bike) => {
  const availableColors = bike?.colorOptions ?? bike?.colors
  if (!Array.isArray(availableColors)) return bikePaintOptions
  return availableColors.map((color) => {
    if (typeof color === 'string') {
      return bikePaintOptions.find((option) => option.name.toLowerCase() === color.toLowerCase())
        || { name: color, hex: color, deep: color, swatch: color, filter: 'none' }
    }
    return color
  }).filter((color) => color?.name && color?.hex && color?.swatch)
}

function Icon({ name, size = 18 }) {
  const paths = {
    ride: <><path d="M5 17h14l-1.6-5.2a2 2 0 0 0-1.9-1.4H8.5a2 2 0 0 0-1.9 1.4L5 17Z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/><path d="m9 10 1.5-3h3L15 10M12 7V5"/></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.ride}</svg>
}

function Bike3D({ interactive = false, showCaption = true, paint }) {
  const [rotation, setRotation] = useState(-14)
  const drag = useRef(null)
  const startDrag = (event) => {
    if (!interactive) return
    drag.current = { x: event.clientX, rotation }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const moveDrag = (event) => {
    if (drag.current) setRotation(drag.current.rotation + (event.clientX - drag.current.x) * 0.8)
  }
  const stopDrag = () => { drag.current = null }
  const tankGradientId = `bike-tank-${paint?.name.toLowerCase().replaceAll(' ', '-') || 'default'}`
  return <div className={`bike3d-stage${interactive ? ' interactive' : ''}`} aria-label={interactive ? 'Drag or use arrow keys to rotate the motorcycle 360 degrees' : 'Animated 3D style motorcycle illustration'} role={interactive ? 'group' : 'img'}><div className="bike3d-aura"/><div className="bike3d-model" style={interactive ? { '--bike-rotation': `${rotation}deg` } : undefined} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag} onKeyDown={(event) => { if (event.key === 'ArrowLeft') setRotation((value) => value - 15); if (event.key === 'ArrowRight') setRotation((value) => value + 15) }} tabIndex={interactive ? 0 : undefined}><svg viewBox="0 0 620 360" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id={tankGradientId} x1="250" y1="115" x2="373" y2="190" gradientUnits="userSpaceOnUse"><stop stopColor={paint?.light || '#e9f6b6'}/><stop offset=".55" stopColor={paint?.mid || '#a8ca62'}/><stop offset="1" stopColor={paint?.dark || '#506c3d'}/></linearGradient><linearGradient id="metal" x1="160" y1="190" x2="480" y2="260" gradientUnits="userSpaceOnUse"><stop stopColor="#f4f4e8"/><stop offset=".5" stopColor="#829282"/><stop offset="1" stopColor="#e2ead2"/></linearGradient><radialGradient id="wheel"><stop stopColor="#29352e"/><stop offset=".7" stopColor="#101713"/><stop offset=".73" stopColor="#d5e4b0"/><stop offset=".79" stopColor="#61744f"/><stop offset=".84" stopColor="#17211b"/></radialGradient></defs><ellipse cx="315" cy="311" rx="208" ry="20" fill="#d3f36b" fillOpacity=".12"/><g className="bike3d-body"><g className="wheel-spin"><circle cx="163" cy="250" r="72" fill="url(#wheel)" stroke="#91a276" strokeWidth="2"/><circle cx="163" cy="250" r="42" stroke="#c8d6ad" strokeOpacity=".65" strokeWidth="2"/><path d="M163 208v84M121 250h84M133 220l60 60m0-60-60 60" stroke="#a9b797" strokeOpacity=".68" strokeWidth="2"/><circle cx="163" cy="250" r="10" fill="#c9daaa"/></g><g className="wheel-spin"><circle cx="465" cy="250" r="72" fill="url(#wheel)" stroke="#91a276" strokeWidth="2"/><circle cx="465" cy="250" r="42" stroke="#c8d6ad" strokeOpacity=".65" strokeWidth="2"/><path d="M465 208v84m-42-42h84m-72-30 60 60m0-60-60 60" stroke="#a9b797" strokeOpacity=".68" strokeWidth="2"/><circle cx="465" cy="250" r="10" fill="#c9daaa"/></g><path d="m162 247 76-91 74 89-110 5m36-94 112 4 115 90m-189-91 47 91m27-91 32 92m-74-90-41-22h-65l-34 27m173-8 48-41 36 4 27 30m-37-32 15-30 37 1 13 36" stroke="url(#metal)" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round"/><path d="m242 154 31-47h80l28 21-31 39-80 8-28-21Z" fill={`url(#${tankGradientId})`} stroke={paint?.light || '#d5e5b6'} strokeWidth="2"/><path d="M276 106h56l18 10h-83l9-10Zm58-3 23 4 17 13-29-2-11-15Z" fill="#26332b" stroke="#a6b886" strokeWidth="2"/><path d="m180 151-29-27 10-9 40 20-21 16Zm284-19 23-37 11 5-9 50-25-18Z" fill="#c3d49e" stroke="#dce6c9" strokeWidth="3"/><path d="m461 92 31 1 13 8-39 2-5-11Zm-303 18-18-9-12 7 19 9 11-7Z" fill="#e5efcb"/><path d="m247 178-33 28 44 15 55-31-66-12Zm73 13 32 4 28 37-49 1-22-42Z" fill="#91aa68" stroke="#cfdfad" strokeWidth="3"/><path d="m267 221-17 22 50 10 25-17-58-15Zm94 11 40 13 34 1-12 13h-74l12-27Z" fill="#415247" stroke="#a4b58c" strokeWidth="3"/><path d="m245 152-38-9-35 14m214 5 38-18 25 12" stroke="#e3edcf" strokeWidth="5" strokeLinecap="round"/><circle cx="164" cy="250" r="5" fill="#e1edc5"/><circle cx="465" cy="250" r="5" fill="#e1edc5"/></g></svg></div>{showCaption && <div className="bike3d-caption"><span>HILLRIDE GARAGE</span><strong>Find your <em>perfect cc.</em></strong><small>100 CC — 400 CC · MADE FOR INDIA</small></div>}{!interactive && <><span className="bike3d-orbit orbit-one"/><span className="bike3d-orbit orbit-two"/></>}</div>
}

function BikePhoto({ bike, width = 700, className = '', style }) {
  const image = typeof bike?.image === 'string' && bike.image.trim() ? bike.image.trim() : ''
  const src = image ? (/^https?:\/\//i.test(image) ? image : photo(image, width)) : ''
  const [failedSrc, setFailedSrc] = useState('')

  if (!src || failedSrc === src) {
    return <div className={`bike-image-placeholder ${className}`} role="img" aria-label={`Photo unavailable for ${bike?.name || 'this bike'}`}>
      <Icon name="ride" size={30}/>
      <strong>{bike?.name || 'Bike photo unavailable'}</strong>
      <small>Model photo unavailable</small>
    </div>
  }

  return <img className={className} src={src} alt={bike.name} loading="lazy" decoding="async" onError={() => setFailedSrc(src)} style={style}/>
}

function BikeSelector({ bikes, selected, paintByBike, paint, onBikeChange, onPaintChange, location, date, rideMode }) {
  const trackRef = useRef(null)
  const slideRefs = useRef(new Map())
  const drag = useRef(null)
  const scrollTimer = useRef(0)
  const [dragging, setDragging] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const selectedIndex = bikes.findIndex((bike) => bike.id === selected?.id)
  const colorOptions = getBikePaintOptions(selected)
  const dateLabel = date
    ? new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    : 'Date not selected'

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const index = selectedIndex >= 0 ? selectedIndex : 0
      const track = trackRef.current
      const slide = slideRefs.current.get(bikes[index]?.id)
      if (track && slide) {
        track.scrollTo({
          left: slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2,
          behavior: reducedMotion ? 'auto' : 'smooth',
        })
        if (selectedIndex < 0) onBikeChange(bikes[index])
      }
    })
    return () => window.cancelAnimationFrame(frame)
  }, [bikes, selectedIndex, reducedMotion, onBikeChange])

  useEffect(() => () => window.clearTimeout(scrollTimer.current), [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return undefined
    const handleWheel = (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      event.preventDefault()
      track.scrollLeft += event.deltaY
    }
    track.addEventListener('wheel', handleWheel, { passive: false })
    return () => track.removeEventListener('wheel', handleWheel)
  }, [bikes.length])

  const scrollToIndex = (index) => {
    const boundedIndex = Math.max(0, Math.min(index, bikes.length - 1))
    const track = trackRef.current
    const slide = slideRefs.current.get(bikes[boundedIndex]?.id)
    if (track && slide) {
      track.scrollTo({
        left: slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2,
        behavior: reducedMotion ? 'auto' : 'smooth',
      })
    }
  }

  const updateCenteredBike = (event) => {
    const track = event.currentTarget
    window.clearTimeout(scrollTimer.current)
    scrollTimer.current = window.setTimeout(() => {
      const center = track.getBoundingClientRect().left + track.clientWidth / 2
      const slides = [...track.children]
      const nearestSlide = slides.reduce((nearest, slide) => {
        const distance = Math.abs(slide.getBoundingClientRect().left + slide.clientWidth / 2 - center)
        return distance < nearest.distance ? { slide, distance } : nearest
      }, { slide: null, distance: Infinity }).slide
      const nextBike = bikes[slides.indexOf(nearestSlide)]
      if (nextBike && nextBike.id !== selected?.id) onBikeChange(nextBike)
    }, 120)
  }

  const startDrag = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    drag.current = { x: event.clientX, y: event.clientY, scrollLeft: event.currentTarget.scrollLeft, pointerType: event.pointerType }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const moveDrag = (event) => {
    if (!drag.current) return
    const distance = event.clientX - drag.current.x
    const verticalDistance = event.clientY - drag.current.y
    if (drag.current.pointerType !== 'mouse' && Math.abs(verticalDistance) > Math.abs(distance)) return
    if (Math.abs(distance) > 4) setDragging(true)
    event.currentTarget.scrollLeft = drag.current.scrollLeft - distance
  }
  const stopDrag = () => {
    drag.current = null
    setDragging(false)
  }
  const handleKeyDown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    scrollToIndex(selectedIndex + (event.key === 'ArrowRight' ? 1 : -1))
  }
  return <section className={`bike-selector${dragging ? ' dragging' : ''}`} style={{ '--paint-colour': paint?.hex || '#71844e', '--paint-deep': paint?.deep || '#263b2e' }} aria-label="Choose a bike and colour">
    <div className="bike-selector-heading"><span>BIKES · SAMPLE AVAILABILITY</span><small>{location || 'All locations'} · {dateLabel} · {rideMode === 'rider' ? 'With rider' : 'Self ride'}</small></div>
    {bikes.length ? <>
      <div className="bike-selector-viewport" ref={trackRef} tabIndex={0} role="listbox" aria-label="Available bikes. Use left and right arrow keys to select." onScroll={updateCenteredBike} onKeyDown={handleKeyDown} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag} onLostPointerCapture={stopDrag}>
        {bikes.map((bike) => {
          const bikeColors = getBikePaintOptions(bike)
          const bikePaint = bikeColors.find((option) => option.name === paintByBike[bike.id]) || bikeColors[0]
          const colorImage = bike.colorImages?.[bikePaint?.name]
          const image = colorImage || bike.image
          const displayBike = { ...bike, image }
          const isSelected = bike.id === selected?.id
          return <article className={`bike-selector-slide${isSelected ? ' selected' : ''}`} key={bike.id} ref={(element) => {
            if (element) slideRefs.current.set(bike.id, element)
            else slideRefs.current.delete(bike.id)
          }} role="option" aria-selected={isSelected} aria-label={`${bike.name}, ${bike.cc} cc, ${bike.type}`}>
            <div className="bike-selector-image-wrap"><BikePhoto bike={displayBike} width={800} className="bike-selector-image" style={{ filter: colorImage ? 'none' : bikePaint?.filter || 'none' }}/></div>
            <strong>{bike.name}</strong>
            <small>{bike.cc || '—'} cc · {bike.type}</small>
          </article>
        })}
      </div>
      <button className="bike-selector-arrow previous" type="button" onClick={() => scrollToIndex(selectedIndex - 1)} disabled={selectedIndex <= 0} aria-label="Previous bike">←</button>
      <button className="bike-selector-arrow next" type="button" onClick={() => scrollToIndex(selectedIndex + 1)} disabled={selectedIndex < 0 || selectedIndex >= bikes.length - 1} aria-label="Next bike">→</button>
      <div className="bike-selector-controls">
        <div className="bike-selector-colours">
          <div className="bike-selector-color-heading"><span>COLOUR PREVIEW</span><strong>{paint?.name || 'No colour options listed'}</strong></div>
          {colorOptions.length ? <div className="bike-selector-swatches">{colorOptions.map((option) => <button key={option.name} type="button" className={`bike-selector-swatch${paint?.name === option.name ? ' selected' : ''}`} style={{ backgroundColor: option.swatch }} onClick={() => onPaintChange(selected?.id, option)} aria-label={`Choose ${option.name} for ${selected?.name}`} aria-pressed={paint?.name === option.name}/>)}</div> : <p className="bike-selector-missing">No colour options were supplied for this bike.</p>}
          {paint && <small className="bike-selector-variant-note">{selected?.colorImages?.[paint.name] ? 'Model-specific colour photo' : 'Sample tint · exact colour photo missing'}</small>}
        </div>
        <div className="bike-selector-thumbnails" aria-label="Jump to a bike">
          {bikes.map((bike, index) => <button key={bike.id} type="button" className={`bike-selector-thumbnail${bike.id === selected?.id ? ' selected' : ''}`} onClick={() => scrollToIndex(index)} aria-label={`Select ${bike.name}`} aria-current={bike.id === selected?.id ? 'true' : undefined}><BikePhoto bike={bike} width={160}/></button>)}
        </div>
      </div>
    </> : <div className="bike-selector-empty"><Icon name="ride" size={32}/><strong>No bikes match this search</strong><small>Try another location, date, or ride type.</small></div>}
  </section>
}

function App() {
  const [page, setPage] = useState(routePage)
  const [role, setRole] = useState(() => window.location.pathname === '/bikes' ? 'customer' : read('hillride-role', 'customer'))
  const [customer, setCustomer] = useState(() => read('hillride-customer', null))
  const [bikes, setBikes] = useState(readBikes)
  const [bookings, setBookings] = useState(() => read('hillride-bookings', []))
  const [selected, setSelected] = useState(() => read('hillride-pending-bike', null))
  const [bikePaintByBike, setBikePaintByBike] = useState(() => read('hillride-bike-paints', {}))
  const paintOptions = useMemo(() => getBikePaintOptions(selected), [selected])
  const bikePaint = paintOptions.find((option) => option.name === bikePaintByBike[selected?.id]) || paintOptions[0] || null
  const [rideMode, setRideMode] = useState(() => window.location.pathname === '/bikes' ? readBikeSearchFromUrl().type : read('hillride-ride-mode', 'self'))
  const [search, setSearch] = useState(() => window.location.pathname === '/bikes' ? readBikeSearchFromUrl().location : '')
  const [pickupDate, setPickupDate] = useState(() => window.location.pathname === '/bikes' ? readBikeSearchFromUrl().date : defaultSearchDate())
  const [showBikeCards, setShowBikeCards] = useState(() => routePage() === 'bikes')
  const [ccRange, setCcRange] = useState('all')
  const bikeRailRefs = useRef({})
  const navigationPending = useRef(false)
  const [selectedBikeType, setSelectedBikeType] = useState(null)
  const [customerKind, setCustomerKind] = useState('Tourist')
  const [notice, setNotice] = useState('')

  useEffect(() => { localStorage.setItem('hillride-bikes', JSON.stringify(bikes)) }, [bikes])
  useEffect(() => { localStorage.setItem('hillride-bookings', JSON.stringify(bookings)) }, [bookings])
  useEffect(() => { localStorage.setItem('hillride-bike-paints', JSON.stringify(bikePaintByBike)) }, [bikePaintByBike])
  useEffect(() => { localStorage.setItem('hillride-role', JSON.stringify(role)) }, [role])
  useEffect(() => { if (customer) localStorage.setItem('hillride-customer', JSON.stringify(customer)) }, [customer])
  useEffect(() => { localStorage.setItem('hillride-ride-mode', JSON.stringify(rideMode)) }, [rideMode])
  useEffect(() => {
    if (window.location.pathname === '/') window.history.replaceState({}, '', '/customer')
    const onPop = () => {
      const nextPage = routePage()
      setPage(nextPage)
      if (nextPage === 'bikes') {
        const bikeSearch = readBikeSearchFromUrl()
        setSearch(bikeSearch.location)
        setPickupDate(bikeSearch.date)
        setRideMode(bikeSearch.type)
        setShowBikeCards(true)
      }
      if (nextPage === 'owner' || nextPage === 'rider' || nextPage === 'home' || nextPage === 'register' || nextPage === 'bikes') setRole(nextPage === 'owner' || nextPage === 'rider' ? nextPage : 'customer')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const go = (next) => {
    const path = { home: '/customer', register: '/customer/register', owner: '/owner', rider: '/rider', admin: '/admin' }[next] || '/customer'
    if (window.location.pathname !== path) window.history.pushState({}, '', path)
    setPage(next); window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const openBikes = (event) => {
    event.preventDefault()
    if (navigationPending.current) return
    const enteredLocation = search.trim()
    const location = enteredLocation.toLowerCase()
    const date = pickupDate || defaultSearchDate()
    const type = rideMode === 'rider' ? 'rider' : 'self'
    const params = new URLSearchParams({ location, date, type })
    const targetUrl = `/bikes?${params.toString()}`
    if (window.location.pathname + window.location.search === targetUrl) return

    const bounds = event.currentTarget.getBoundingClientRect()
    const x = bounds.left + bounds.width / 2
    const y = bounds.top + bounds.height / 2
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    document.documentElement.style.setProperty('--bike-reveal-x', `${x}px`)
    document.documentElement.style.setProperty('--bike-reveal-y', `${y}px`)
    document.documentElement.style.setProperty('--bike-reveal-radius', `${radius}px`)

    const updatePage = () => {
      window.history.pushState({}, '', targetUrl)
      flushSync(() => {
        setSearch(enteredLocation)
        setPickupDate(date)
        setRideMode(type)
        setRole('customer')
        setPage('bikes')
        setShowBikeCards(false)
      })
      window.scrollTo(0, 0)
    }
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (typeof document.startViewTransition === 'function' && !prefersReducedMotion) {
      navigationPending.current = true
      const transition = document.startViewTransition(updatePage)
      transition.finished.then(
        () => { setShowBikeCards(true); navigationPending.current = false },
        () => { setShowBikeCards(true); navigationPending.current = false },
      )
    } else {
      navigationPending.current = true
      updatePage()
      setShowBikeCards(true)
      navigationPending.current = false
    }
  }
  const toast = (message) => { setNotice(message); window.setTimeout(() => setNotice(''), 3000) }
  const chooseBike = useCallback((bike) => {
    setSelected(bike)
    localStorage.setItem('hillride-pending-bike', JSON.stringify(bike))
  }, [])
  const chooseBikePaint = useCallback((bikeId, paint) => {
    setBikePaintByBike((current) => ({ ...current, [bikeId]: paint.name }))
  }, [])
  const closeBooking = () => {
    setSelected(null)
    localStorage.removeItem('hillride-pending-bike')
  }
  const addBike = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const bike = { id: `bike-${Date.now()}`, name: data.get('name'), cc: Number(data.get('cc')) || 0, mileage: Number(data.get('mileage')) || 0, mileageSource: 'owner', type: data.get('type'), price: Number(data.get('price')), location: data.get('location'), rating: 'New', image: null, tag: 'New listing', available: true }
    setBikes((list) => [bike, ...list]); event.currentTarget.reset(); toast('Your bike is listed and ready for riders.')
  }
  const registerCustomer = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (data.get('password') !== data.get('confirmPassword')) {
      toast('Those passwords do not match.')
      return
    }
    setCustomer({ name: String(data.get('name')).trim(), email: String(data.get('email')).trim().toLowerCase(), phone: String(data.get('phone')).trim(), kind: customerKind, background: String(data.get('background') || '').trim(), baseLocation: String(data.get('baseLocation')).trim() })
    setRole('customer')
    go('home')
    toast(selected ? 'Account ready. Finish booking your bike.' : 'Your HillRide customer profile is ready.')
  }
  const book = (event) => {
    event.preventDefault()
    if (!selected) return
    const form = new FormData(event.currentTarget)
    const booking = { id: `HR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, bike: selected.name, bikeId: selected.id, paint: bikePaint?.name || null, paintHex: bikePaint?.hex || null, customer: form.get('name'), location: selected.location, destination: form.get('destination'), rideMode, date: form.get('date'), days: Number(form.get('days')), total: selected.price * Number(form.get('days')), status: 'Confirmed', createdAt: Date.now(), cancellableUntil: Date.now() + 5 * 60 * 1000 }
    setBookings((list) => [booking, ...list]); closeBooking(); go('home'); toast(`Ride reserved! Booking ${booking.id}`)
  }
  const cancelBooking = (bookingId) => {
    const booking = bookings.find((item) => item.id === bookingId)
    if (!booking || Date.now() > booking.cancellableUntil) return toast('The 5-minute free cancellation window has ended.')
    setBookings((list) => list.map((item) => item.id === bookingId ? { ...item, status: 'Cancelled', cancelledAt: Date.now() } : item))
    toast('Booking cancelled within the free 5-minute window.')
  }
  const filtered = useMemo(() => filterAvailableBikes(bikes, { searchText: search, date: pickupDate, rideMode }).filter((bike) => ccRange === 'all' || (ccRange === '100-150' && bike.cc >= 100 && bike.cc <= 150) || (ccRange === '151-250' && bike.cc >= 151 && bike.cc <= 250) || (ccRange === '251-400' && bike.cc >= 251 && bike.cc <= 400) || (ccRange === '401-500' && bike.cc >= 401 && bike.cc <= 500) || (ccRange === '501-700' && bike.cc >= 501 && bike.cc <= 700)), [bikes, search, pickupDate, rideMode, ccRange])
  const selectorBikes = useMemo(() => filterAvailableBikes(bikes, page === 'bikes'
    ? { location: search, date: pickupDate, rideMode }
    : { searchText: search, date: pickupDate, rideMode }), [bikes, page, search, pickupDate, rideMode])
  const bikeCategories = useMemo(() => {
    const baseCategories = ['Adventure', 'Cruiser', 'Commuter', 'Scooter', 'Sport', 'Street']
    const categories = [...baseCategories, ...Array.from(new Set(bikes.map((bike) => bike.type).filter((type) => type && !baseCategories.includes(type))))]
    return categories.map((name) => {
      const categoryBikes = filtered.filter((bike) => matchesBikeType(bike, name))
      return { name, bikes: categoryBikes, sample: categoryBikes[0] }
    })
  }, [filtered, bikes])
  const scrollBikeRail = (railName, direction) => {
    const rail = bikeRailRefs.current[railName]
    rail?.scrollBy({ left: direction * Math.max(260, rail.clientWidth * 0.78), behavior: 'smooth' })
  }
  const selectedCategory = bikeCategories.find((category) => category.name === selectedBikeType)
  const selectedModels = selectedCategory?.bikes || []
  useEffect(() => {
    if (!selectedBikeType) return
    window.requestAnimationFrame(() => document.getElementById('bike-model-step')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }))
  }, [selectedBikeType])
  const roleTitle = role === 'owner' ? 'Owner workspace' : role === 'rider' ? 'Rider workspace' : 'Customer'
  return <div className="app-shell">
    {page !== 'admin' && <header className="topbar"><button className="brand" onClick={() => go('home')} aria-label="ASR Rentals home"><span className="brand-mark"><Icon name="ride" size={22}/></span><span>ASR <span className="brand-accent">Rentals</span><small>THE HILLS ARE CALLING</small></span></button>
      <nav className="main-nav"><button className={page === 'home' ? 'active' : ''} onClick={() => go('home')}>Customer</button><button className={page === 'owner' ? 'active' : ''} onClick={() => { setRole('owner'); go('owner') }}>Bike owner</button><button className={page === 'rider' ? 'active' : ''} onClick={() => { setRole('rider'); go('rider') }}>Rider</button></nav>
      <div className="header-actions"><label className="role-select"><span className="online-dot"/><select aria-label="Switch workspace" value={role} onChange={(event) => { setRole(event.target.value); go(event.target.value === 'owner' ? 'owner' : event.target.value === 'rider' ? 'rider' : 'home') }}><option value="customer">Customer</option><option value="owner">Bike owner</option><option value="rider">Rider</option></select></label>{page === 'register' ? <button className="header-register" onClick={() => { closeBooking(); go('home') }}>Back to bikes</button> : <button className="header-register" onClick={() => customer ? toast(`Signed in as ${customer.name}`) : go('register')}>{customer ? customer.name.split(' ')[0] : 'Create account'}</button>}<button className="avatar" onClick={() => customer ? toast(`${customer.name} · ${customer.email}`) : go('register')} aria-label="Customer account">{customer?.name?.[0]?.toUpperCase() || 'A'}</button></div>
    </header>}
    {page === 'bikes' && <BikesPage bikes={bikes} location={search} date={pickupDate} rideMode={rideMode} showBikeCards={showBikeCards} onEditSearch={() => go('home')} onChooseBike={chooseBike}/>}
    {page === 'home' && <main>
      <section className="hero"><img className="hero-image" src={arakuValleyHero} alt="Misty green hills and fields in Araku Valley"/><div className="hero-shade"/><div className="hero-copy"><div className="eyebrow light"><span/> YOUR NEXT ADVENTURE STARTS HERE</div><h1>Take the long way<br/><em>home.</em></h1><p>Find your ride. Chase the mountains.<br/>Make a story worth telling.</p><button className="button button-primary" onClick={() => document.getElementById('browse')?.scrollIntoView({ behavior: 'smooth' })}>Find your ride <Icon name="arrow"/></button></div><Bike3D/><div className="hero-proof"><span><Icon name="star" size={15}/> 4.9/5</span><span>LOVED BY 12,000+ RIDERS</span></div><div className="hero-index">01 <span/> 03</div></section>
      <section className="search-wrap"><div className="search-box"><label><Icon name="pin"/><span>WHERE TO?<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Araku, Paderu, Vanjangi..."/></span></label><span className="search-divider"/><label><Icon name="calendar"/><span>WHEN?<input type="date" aria-label="Pickup date" value={pickupDate} onChange={(event) => setPickupDate(event.target.value)}/></span></label><button type="button" className="button button-dark" onClick={openBikes}>Explore bikes <Icon name="arrow"/></button></div></section>
      <section className="ride-mode-section section"><div className="ride-mode-heading"><div><div className="eyebrow"><span/> PICK YOUR RIDE STYLE</div><h2>How would you like<br/>to <em>travel?</em></h2></div><p>Choose a booking type first. We'll show local bikes for your trip next.</p></div><div className="ride-mode-options"><button type="button" className={`ride-mode-card${rideMode === 'self' ? ' chosen' : ''}`} aria-pressed={rideMode === 'self'} onClick={() => setRideMode('self')}><span className="ride-mode-radio">{rideMode === 'self' ? '✓' : ''}</span><span className="ride-mode-icon"><Icon name="ride" size={24}/></span><span className="ride-mode-copy"><strong>Bike only</strong><small>Choose a bike and ride yourself. Rider must be 18+ with the required valid licence.</small></span><span className="ride-mode-tag">SELF RIDE</span></button><button type="button" className={`ride-mode-card${rideMode === 'rider' ? ' chosen' : ''}`} aria-pressed={rideMode === 'rider'} onClick={() => setRideMode('rider')}><span className="ride-mode-radio">{rideMode === 'rider' ? '✓' : ''}</span><span className="ride-mode-icon rider-icon"><Icon name="ride" size={24}/><i>+</i></span><span className="ride-mode-copy"><strong>Bike with rider</strong><small>Book a bike with a verified rider. Travel as a passenger; local availability is confirmed.</small></span><span className="ride-mode-tag">PASSENGER</span></button></div></section>
      <section className="browse section" id="browse"><div className="section-heading"><div><div className="eyebrow"><span/> LOCAL HILLRIDES</div><h2>Find your kind<br/>of <em>freedom.</em></h2></div>{selectedBikeType && <div className="browse-actions"><label className="cc-filter">ENGINE SIZE<select aria-label="Filter by engine size" value={ccRange} onChange={(event) => setCcRange(event.target.value)}><option value="all">All engine sizes</option><option value="100-150">100 to 150 cc</option><option value="151-250">151 to 250 cc</option><option value="251-400">251 to 400 cc</option><option value="401-500">401 to 500 cc</option><option value="501-700">501 to 700 cc</option></select></label></div>}</div><div className="bike-picker-stages"><section className="bike-picker-stage"><div className="bike-picker-heading"><div><span>01 / CHOOSE A STYLE</span><h3>Pick a bike type</h3><p>Scroll through the styles, then choose one to see matching bikes.</p></div><div className="bike-rail-controls"><button className="carousel-arrow" type="button" onClick={() => scrollBikeRail('types', -1)} aria-label="Scroll bike types left">&lsaquo;</button><button className="carousel-arrow" type="button" onClick={() => scrollBikeRail('types', 1)} aria-label="Scroll bike types right">&rsaquo;</button></div></div><div className="bike-type-rail" ref={(element) => { bikeRailRefs.current.types = element }} aria-label="Scrollable bike types">{bikeCategories.map(({ name, bikes: categoryBikes, sample }) => <button className={`bike-type-card${selectedBikeType === name ? ' selected' : ''}`} type="button" key={name} aria-pressed={selectedBikeType === name} onClick={() => { setSelectedBikeType(name); bikeRailRefs.current.models?.scrollTo({ left: 0, behavior: 'smooth' }) }}>{sample ? <BikePhoto bike={sample} width={800}/> : <span className="bike-type-placeholder">{name}</span>}<span className="bike-type-copy"><strong>{name}</strong><small>{categoryBikes.length} {categoryBikes.length === 1 ? 'bike' : 'bikes'} available</small></span></button>)}</div></section>{selectedBikeType && <section className="bike-model-stage" id="bike-model-step"><div className="bike-picker-heading"><div><span>02 / CHOOSE YOUR BIKE</span><h3>{selectedBikeType} bikes</h3><p>Compare engine size and model, scroll through the options, then book.</p></div><div className="bike-model-actions"><button className="change-bike-type" type="button" onClick={() => setSelectedBikeType(null)}>Change type</button><div className="bike-rail-controls"><button className="carousel-arrow" type="button" onClick={() => scrollBikeRail('models', -1)} aria-label={`Scroll ${selectedBikeType} models left`}>&lsaquo;</button><button className="carousel-arrow" type="button" onClick={() => scrollBikeRail('models', 1)} aria-label={`Scroll ${selectedBikeType} models right`}>&rsaquo;</button></div></div></div>{selectedModels.length ? <div className="bike-rail" ref={(element) => { bikeRailRefs.current.models = element }} aria-label={`Scrollable ${selectedBikeType} bike models`}>{selectedModels.map((bike) => <article className="bike-card" key={bike.id}><div className="bike-photo"><BikePhoto bike={bike} width={800}/>{bike.tag && <span className="bike-tag">{bike.tag}</span>}<span className="bike-rating"><Icon name="star" size={13}/> {bike.rating}</span></div><div className="bike-info"><div className="bike-meta"><span>{bike.cc || '-'} cc / {bike.type} / {bike.mileage || '-'} km/l*</span><span><Icon name="pin" size={13}/> {bike.location}</span></div><h3>{bike.name}</h3><div className="bike-bottom"><div><strong>{money(bike.price)}</strong><span> / day</span></div><button className="round-arrow" onClick={() => chooseBike(bike)} aria-label={`Book ${bike.name}`}><Icon name="arrow"/></button></div><small className="owner-rate-note">*Mileage is an estimate; confirm it with the owner. Rental rate is separate.</small></div></article>)}</div> : <div className="category-empty">No {selectedBikeType.toLowerCase()} bikes match your current search and engine size. Adjust the filters or choose another type.</div>}</section>}</div></section>
      <section className="journey"><div className="journey-photo"><img src={arakuSunsetRoute} alt="Sunset light over the hills near Araku Valley"/><span className="journey-caption">ARAKU VALLEY · ANDHRA PRADESH</span></div><div className="journey-copy"><div className="eyebrow"><span/> MADE FOR THE MOUNTAIN ROAD</div><h2>The road is yours.<br/><em>Go find out.</em></h2><p>Local rides, properly maintained bikes, and the freedom to take that turn you almost missed. This is how the hills are meant to be seen.</p><div className="journey-stats"><div><strong>24<span>+</span></strong><small>DESTINATIONS</small></div><div><strong>1.2k</strong><small>HAPPY RIDERS</small></div><div><strong>4.9</strong><small>AVERAGE RATING</small></div></div><button className="button button-dark" onClick={() => document.getElementById('browse')?.scrollIntoView({ behavior: 'smooth' })}>Start exploring <Icon name="arrow"/></button></div></section>
      <section className="owner-cta"><div className="eyebrow light"><span/> GOT A BIKE?</div><h2>Your bike could<br/>be someone's <em>best day.</em></h2><p>Join local owners making mountain adventures happen.</p><button className="button button-light" onClick={() => { setRole('owner'); go('owner') }}>List your bike <Icon name="arrow"/></button><span className="cta-number">H / R</span></section>
    </main>}
    {page === 'home' && <LocalPlaces onExplore={(place) => { setSearch(place); document.getElementById('browse')?.scrollIntoView({ behavior: 'smooth' }) }}/ >}
    {page === 'home' && customer && <CustomerTrips bookings={bookings} onCancel={cancelBooking} />}
    {page === 'register' && <main className="register-page"><section className="register-aside"><div className="eyebrow light"><span/> YOUR NEXT RIDE STARTS HERE</div><h1>A little closer<br/>to <em>out there.</em></h1><p>{selected ? `Create your free account to continue booking the ${selected.name}.` : 'Create your free account to book a bike and keep every ride in one place.'}</p><div className="register-perks"><div><span>01</span><strong>Find your fit</strong><small>Compare bikes from 100 cc to 400 cc.</small></div><div><span>02</span><strong>Book in a few taps</strong><small>Choose your ride, dates, and pickup spot.</small></div><div><span>03</span><strong>Keep your plans handy</strong><small>Your bookings stay together in one place.</small></div></div><div className="register-illustration"><Bike3D showCaption={false}/></div></section><section className="register-form-side"><form className="register-form" onSubmit={registerCustomer}><div className="eyebrow"><span/> CUSTOMER REGISTRATION</div><h2>Let's get you <em>rolling.</em></h2><p className="register-intro">{selected ? `Register to reserve the ${selected.name}. You can finish your booking right after.` : 'Enter your details to set up your HillRide customer profile.'}</p><div className="register-fields"><label className="field">Full name<input name="name" autoComplete="name" required minLength="2" placeholder="Your name"/></label><label className="field">Mobile number<input name="phone" type="tel" autoComplete="tel" inputMode="tel" pattern="[+0-9 ()-]{8,18}" required placeholder="+91 98765 43210"/></label><label className="field">I'm here as<select value={customerKind} onChange={(event) => setCustomerKind(event.target.value)}><option>Tourist</option><option>Student</option><option>Working professional</option><option>Local resident</option></select></label>{customerKind !== 'Tourist' && <label className="field">{customerKind === 'Student' ? 'School / college and course' : 'Workplace / role'}<input name="background" required placeholder={customerKind === 'Student' ? 'College and course' : 'Workplace and role'}/></label>}<label className="field">Where are you staying?<input name="baseLocation" required placeholder="Araku, Paderu, or nearby"/></label><div className="register-two"><label className="field">Password<input name="password" type="password" autoComplete="new-password" minLength="8" required placeholder="At least 8 characters"/></label><label className="field">Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" minLength="8" required placeholder="Type it again"/></label></div></div><label className="register-terms"><input type="checkbox" required/><span>I agree to the HillRide terms and privacy policy.</span></label><button className="button button-dark register-submit">{selected ? 'Register & continue booking' : 'Create customer account'} <Icon name="arrow"/></button><div className="register-footnote"><Icon name="shield" size={16}/> Your details stay with your HillRide profile.</div></form></section></main>}
    {page === 'owner' && <main className="workspace"><WorkspaceTop eyebrow="YOUR GARAGE, YOUR RULES" title={<>Make your bike<br/><em>go places.</em></>} subtitle="List your ride, meet the people heading for the hills, and earn on your own schedule."/><div className="owner-layout"><form className="panel listing-form" onSubmit={addBike}><div className="panel-title"><div><span className="step-label">01 / ADD A LISTING</span><h3>Tell us about your bike</h3></div><span className="panel-icon"><Icon name="ride"/></span></div><div className="form-grid"><label className="field wide">Bike name<input name="name" required placeholder="e.g. Royal Enfield Hunter 350"/></label><label className="field">Engine size (cc)<input name="cc" type="number" min="100" max="500" required placeholder="350"/></label><label className="field">Bike type<select name="type"><option>Adventure</option><option>Cruiser</option><option>Commuter</option><option>Sport</option><option>Street</option><option>Scooter</option></select></label><label className="field">Owner rate per day (₹)<input name="price" type="number" min="100" required placeholder="1500"/></label><label className="field">Owner-reported mileage<input name="mileage" type="number" min="5" max="100" required placeholder="35"/></label><label className="field">Pickup location<input name="location" required placeholder="Araku / Paderu / nearby"/></label><label className="field wide">A little about your ride<textarea placeholder="Service history, comfort, and what riders should know" rows="3"/></label></div><div className="owner-fee-note"><Icon name="shield" size={17}/><span><strong>Local owner onboarding</strong><small>A one-time partner fee applies. We'll show the confirmed amount before payment or approval.</small></span></div><div className="form-footer"><span><Icon name="shield" size={16}/> Bike, permit, and condition details reviewed before listing</span><button className="button button-dark">Submit for review <Icon name="arrow"/></button></div></form><aside className="owner-aside"><div className="owner-note"><span className="note-symbol">↗</span><h3>Local bikes.<br/>Local knowledge.</h3><p>List a ride you maintain and know well. Your estimate helps riders compare running costs.</p></div><div className="stat-card"><span>YOUR LISTINGS</span><strong>{bikes.filter((b) => !initialBikes.some((i) => i.id === b.id)).length}</strong><small>Bike listings on HillRide</small></div><div className="stat-card"><span>YOUR BOOKINGS</span><strong>{bookings.length}</strong><small>Rides reserved so far</small></div></aside></div><section className="workspace-list"><div className="section-heading compact"><div><div className="eyebrow"><span/> YOUR FLEET</div><h2>Listed <em>bikes.</em></h2></div></div><div className="table-wrap"><table><thead><tr><th>BIKE</th><th>LOCATION</th><th>DAILY RATE</th><th>STATUS</th></tr></thead><tbody>{bikes.slice(0, 8).map((bike) => <tr key={bike.id}><td><strong>{bike.name}</strong><small>{bike.cc ? `${bike.cc} cc · ` : ''}${bike.type} · {bike.mileage || '—'} km/l</small></td><td>{bike.location}</td><td>{money(bike.price)}</td><td><span className="status-pill">● Available</span></td></tr>)}</tbody></table></div></section></main>}
    {page === 'rider' && <main className="workspace"><WorkspaceTop eyebrow="YOUR NEXT RIDE IS WAITING" title={<>Out here, every<br/>ride is a <em>story.</em></>} subtitle="Pick up a booking, keep your customers in the loop, and get out on the road."/><div className="rider-overview"><div className="rider-welcome"><div className="eyebrow light"><span/> RIDER DASHBOARD</div><h3>Hey, rider.<br/>Ready to roll?</h3><p>Your assigned trips and the details you need for the road.</p></div><div className="rider-stat"><span>AVAILABLE TRIPS</span><strong>{bookings.filter((b) => b.status === 'Confirmed').length}</strong><small>Ready for pickup</small></div><div className="rider-stat"><span>COMPLETED</span><strong>{bookings.filter((b) => b.status === 'Completed').length}</strong><small>Trips this season</small></div></div><section className="workspace-list"><div className="section-heading compact"><div><div className="eyebrow"><span/> THE ROAD AHEAD</div><h2>Your <em>trips.</em></h2></div></div>{bookings.length ? <div className="table-wrap"><table><thead><tr><th>BOOKING</th><th>RENTER</th><th>PICKUP</th><th>DATE</th><th>STATUS</th><th/></tr></thead><tbody>{bookings.map((booking) => <tr key={booking.id}><td><strong>{booking.bike}</strong><small>{booking.id}</small></td><td>{booking.customer}</td><td>{booking.location}</td><td>{booking.date}</td><td><span className="status-pill">● {booking.status}</span></td><td><button className="small-action" onClick={() => { setBookings((list) => list.map((item) => item.id === booking.id ? { ...item, status: item.status === 'Completed' ? 'Completed' : 'Completed' } : item)); toast('Trip marked complete.') }}>Complete</button></td></tr>)}</tbody></table></div> : <div className="empty-panel"><span><Icon name="calendar" size={24}/></span><h3>No trips on the board yet.</h3><p>New bookings will show up here when customers reserve a bike.</p></div>}</section><section className="rider-tip"><span><Icon name="shield" size={21}/></span><div><strong>Good rides start with a quick check.</strong><p>Confirm the bike condition and pickup details with the owner before every trip.</p></div></section></main>}
    {page === 'admin' && <main className="admin-page"><aside className="admin-sidebar"><button className="brand admin-brand" onClick={() => go('admin')}><span className="brand-mark"><Icon name="ride" size={22}/></span><span>ASR <span className="brand-accent">Rentals</span><small>CONTROL ROOM</small></span></button><div className="admin-label">MANAGEMENT</div><button className="admin-link selected"><span>◫</span>Overview</button><button className="admin-link" onClick={() => document.getElementById('admin-bookings')?.scrollIntoView({ behavior: 'smooth' })}><span>âŒ�</span>Bookings <b>{bookings.length}</b></button><button className="admin-link" onClick={() => document.getElementById('admin-fleet')?.scrollIntoView({ behavior: 'smooth' })}><span>♧</span>Fleet <b>{bikes.length}</b></button><button className="admin-link" onClick={() => toast('Owner applications are all up to date.')}><span>◎</span>Owners</button><div className="admin-side-bottom"><span className="admin-avatar">A</span><span><strong>Administrator</strong><small>Full access</small></span><button aria-label="Back to customer site" onClick={() => go('home')}><Icon name="logout" size={17}/></button></div></aside><section className="admin-content"><header className="admin-header"><div><div className="eyebrow"><span/> CONTROL ROOM</div><h1>Good morning, Admin.</h1><p>Here's how HillRide is doing today.</p></div><div className="admin-header-right"><span className="live-label"><i/> LIVE OVERVIEW</span><span className="admin-date">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span></div></header><div className="admin-metrics"><Metric label="TOTAL BOOKINGS" value={String(bookings.length + 128).padStart(3, '0')} change="12.8%" icon="calendar"/><Metric label="ACTIVE RIDES" value={String(bookings.filter((b) => b.status === 'Confirmed').length + 8).padStart(2, '0')} change="Live now" icon="ride"/><Metric label="REGISTERED BIKES" value={String(bikes.length + 42).padStart(2, '0')} change="Across 8 cities" icon="shield"/><Metric label="GROSS REVENUE" value={money(bookings.reduce((sum, b) => sum + b.total, 0) + 284500)} change="This month" icon="star"/></div><div className="admin-panels"><section className="panel admin-chart"><div className="panel-title"><div><span className="step-label">BOOKING ACTIVITY</span><h3>Rides over time</h3></div><select aria-label="Chart period"><option>Last 7 days</option><option>Last 30 days</option></select></div><div className="chart"><div className="chart-y"><span>40</span><span>30</span><span>20</span><span>10</span><span>0</span></div><div className="chart-main"><div className="chart-gridlines"><i/><i/><i/><i/><i/></div><div className="chart-bars">{[['MON', 42], ['TUE', 66], ['WED', 48], ['THU', 82], ['FRI', 58], ['SAT', 100], ['SUN', 72]].map(([day, height]) => <div className="chart-column" key={day}><span style={{ height: `${height}%` }}/><small>{day}</small></div>)}</div></div></div></section><section className="panel admin-activity"><div className="panel-title"><div><span className="step-label">AT A GLANCE</span><h3>Today's pulse</h3></div><span className="pulse-dot"/></div><div className="pulse-row"><span className="pulse-icon warm"><Icon name="ride"/></span><span><strong>Rides in progress</strong><small>Out on the mountain roads</small></span><b>08</b></div><div className="pulse-row"><span className="pulse-icon cool"><Icon name="clock"/></span><span><strong>Awaiting pickup</strong><small>Scheduled for today</small></span><b>05</b></div><div className="pulse-row"><span className="pulse-icon green"><Icon name="shield"/></span><span><strong>New owner listings</strong><small>Ready for review</small></span><b>03</b></div><button className="admin-action" onClick={() => { setRole('owner'); go('owner') }}>Review owner workspace <Icon name="arrow" size={15}/></button></section></div><section className="panel admin-bookings" id="admin-bookings"><div className="panel-title"><div><span className="step-label">LATEST ACTIVITY</span><h3>Recent bookings</h3></div><button className="text-link" onClick={() => setBookings([])}>Clear demo bookings <Icon name="arrow"/></button></div><div className="table-wrap"><table><thead><tr><th>BOOKING ID</th><th>CUSTOMER</th><th>BIKE</th><th>LOCATION</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{bookings.slice(0, 5).map((booking) => <tr key={booking.id}><td><strong>{booking.id}</strong></td><td>{booking.customer}</td><td>{booking.bike}</td><td>{booking.location}</td><td>{money(booking.total)}</td><td><span className="status-pill">● {booking.status}</span></td></tr>)}{bookings.length === 0 && <tr><td><strong>HR-842901</strong><small>Today, 10:42 AM</small></td><td>Arjun Mehta</td><td>Himalayan 450</td><td>Manali</td><td>₹3,798</td><td><span className="status-pill">● In progress</span></td></tr>}</tbody></table></div></section></section></main>}
    {page !== 'admin' && <footer className="footer"><button className="brand footer-brand" onClick={() => go('home')}><span className="brand-mark"><Icon name="ride" size={19}/></span><span>ASR <span className="brand-accent">Rentals</span></span></button><span>THE HILLS ARE CALLING. ANSWER THEM.</span></footer>}
    {selected && (page === 'home' || page === 'bikes') && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeBooking() }}><form className="booking-modal booking-modal-configurator" onSubmit={book}><button type="button" className="modal-close" onClick={closeBooking}>×</button><div className="modal-viewer"><BikeSelector bikes={selectorBikes} selected={selected} paintByBike={bikePaintByBike} paint={bikePaint} onBikeChange={chooseBike} onPaintChange={chooseBikePaint} location={page === 'bikes' ? search : ''} date={pickupDate} rideMode={rideMode}/></div><div className="modal-content">
        <div className="eyebrow"><span/> {customer ? 'RESERVE YOUR RIDE' : 'CUSTOMIZE YOUR RIDE'}</div>
        <h2>{selected.name}</h2>
        <div className="modal-meta"><span><Icon name="pin" size={15}/> {selected.location}</span><span>{selected.cc} cc · {selected.type}</span></div>
        <div className="modal-price"><strong>{money(selected.price)}</strong> / day <span>≈ estimated {selected.mileage || 'Not listed'} km/l</span></div>
        <details className="selected-bike-specs"><summary>View bike specs</summary><div><span><small>ENGINE</small><strong>{selected.cc} cc</strong></span><span><small>TYPE</small><strong>{selected.type}</strong></span><span><small>EST. MILEAGE</small><strong>{selected.mileage || 'Not listed'} km/l</strong></span></div></details>
        {customer ? <>
          <div className="condition-summary"><span className="condition-mark">✓</span><div><strong>See the bike's condition before pickup</strong><small>Owner and customer complete a photo check together before the ride starts.</small></div><details><summary>What gets checked</summary><p>Body panels, tyres, lights, mirrors, odometer, fuel level, and existing marks are photographed at handoff. Any damage claim needs a matched before/after record and review.</p></details></div>
          <div className={`ride-mode-summary ${rideMode}`}><span className="ride-mode-icon"><Icon name="ride" size={18}/></span><span><small>YOUR BOOKING TYPE</small><strong>{rideMode === 'rider' ? 'Bike with rider · passenger trip' : 'Bike only · self ride'}</strong><em>{rideMode === 'rider' ? 'A verified rider accompanies you; service availability is confirmed locally.' : 'Rider must be 18+ and hold the required valid licence.'}</em></span></div>
          <div className="form-grid"><label className="field wide">Where would you like to go?<select name="destination"><option>Explore near {selected.location}</option><option>Araku Valley</option><option>Borra Caves · check access</option><option>Paderu viewpoint</option><option>Vanjangi · check current local advisory</option></select></label><label className="field wide">Your name<input name="name" autoComplete="name" required defaultValue={customer.name}/></label><label className="field">Pickup date<input name="date" type="date" min={new Date().toISOString().slice(0, 10)} required defaultValue={new Date(Date.now() + 86400000).toISOString().slice(0, 10)}/></label><label className="field">How many days?<select name="days"><option value="1">1 day</option><option value="2">2 days</option><option value="3">3 days</option><option value="5">5 days</option><option value="7">7 days</option></select></label></div>
          <p className="booking-policy">Free cancellation for 5 minutes after booking. Ride bookings require age and licence checks; rider service availability is confirmed with the local operator.</p>
          <div className="modal-total"><span>Bike rental estimate</span><strong>{money(selected.price)} <small>/ day</small></strong></div>
          <button className="button button-dark modal-submit">Confirm booking <Icon name="arrow"/></button>
        </> : <><p className="booking-policy">Choose a paint colour and review the bike details. Your selection will stay with you when you continue to booking.</p><button className="button button-dark modal-submit" type="button" onClick={() => { go('register'); toast('Create your account to continue with this bike.') }}>Create account to continue <Icon name="arrow"/></button></>}
      </div></form></div>}
    {notice && <div className="toast"><span>✓</span>{notice}</div>}
  </div>
}

function BikesPage({ bikes, location, date, rideMode, showBikeCards, onEditSearch, onChooseBike }) {
  const [bikeType, setBikeType] = useState('all')
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 180)
    return () => window.clearTimeout(timer)
  }, [])

  const bikeTypes = useMemo(() => {
    if (!Array.isArray(bikes)) return []
    const commonTypes = ['Adventure', 'Cruiser', 'Commuter', 'Scooter', 'Sport', 'Street']
    const otherTypes = bikes.map((bike) => bike.type).filter((type) => type && !commonTypes.includes(type))
    return [...commonTypes, ...new Set(otherTypes)]
  }, [bikes])
  const filteredBikes = useMemo(() => {
    if (!Array.isArray(bikes)) return []
    return filterAvailableBikes(bikes, { location, date, rideMode, bikeType })
  }, [bikes, bikeType, date, location, rideMode])
  const dateLabel = new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  const locationLabel = location ? location.replace(/(^|[\s-])\S/g, (letter) => letter.toUpperCase()) : 'All locations'

  return <main className="bikes-page section">
    <div className="section-heading bikes-page-heading"><div><div className="eyebrow"><span/> HILLRIDE SEARCH</div><h1>Bikes for your <em>ride.</em></h1></div><button className="text-link bikes-edit-search" type="button" onClick={onEditSearch}>Edit search</button></div>
    <div className="bikes-search-summary" aria-label="Search summary"><span><Icon name="pin" size={15}/>{locationLabel}</span><span><Icon name="calendar" size={15}/>{dateLabel}</span><span><Icon name="ride" size={16}/>{rideMode === 'rider' ? 'Bike with rider' : 'Bike only'}</span></div>
    <p className="bikes-mock-note"><strong>Sample availability:</strong> Date and rider-service matches are mock data; confirm exact availability with the owner.</p>
    <div className="bikes-filter-row"><label className="cc-filter">BIKE TYPE<select aria-label="Filter by bike type" value={bikeType} onChange={(event) => setBikeType(event.target.value)}><option value="all">All bike types</option>{bikeTypes.map((type) => <option key={type}>{type}</option>)}</select></label><span>{loading || !Array.isArray(bikes) ? 'Checking bikes…' : `${filteredBikes.length} bikes found`}</span></div>
    {loading ? <div className="bike-results-grid" role="status" aria-label="Loading bikes">{[0, 1, 2].map((item) => <div className="bike-loading-card" key={item}><div/><span/><span/></div>)}</div>
      : !Array.isArray(bikes) ? <div className="bike-results-state" role="alert"><h2>We couldn't load bikes.</h2><p>Please try again.</p><button className="button button-dark" type="button" onClick={() => window.location.reload()}>Retry</button></div>
        : filteredBikes.length ? <div className="bike-results-grid">{filteredBikes.map((bike, index) => <article className={`bike-card bike-result-card${showBikeCards ? ' entering' : ''}`} key={bike.id} style={{ '--card-index': index }}>
          <div className="bike-photo"><BikePhoto bike={bike} width={800}/>{bike.tag && <span className="bike-tag">{bike.tag}</span>}<span className="bike-rating"><Icon name="star" size={13}/>{bike.rating || 'New'}</span></div>
          <div className="bike-info"><div className="bike-meta"><span>{bike.cc || '-'} cc / {bike.type} / {bike.mileage || '-'} km/l*</span><span><Icon name="pin" size={13}/>{bike.location}</span></div><h3>{bike.name}</h3><div className="bike-bottom"><div><strong>{money(bike.price)}</strong><span> / day</span></div><button className="round-arrow" type="button" onClick={() => onChooseBike(bike)} aria-label={`View ${bike.name}`}><Icon name="arrow"/></button></div><small className="owner-rate-note">*Mileage is an estimate; confirm it with the owner.</small></div>
        </article>)}</div> : <div className="bike-results-state"><h2>No matching bikes yet.</h2><p>Try another location or bike type, or edit your search.</p><button className="button button-dark" type="button" onClick={() => setBikeType('all')}>Show all bike types</button><button className="text-link" type="button" onClick={onEditSearch}>Edit search</button></div>}
  </main>
}

function LocalPlaces({ onExplore }) {
  const [reviews, setReviews] = useState(() => read('hillride-place-feedback', {}))
  const [activeReview, setActiveReview] = useState(null)
  const [reviewMessage, setReviewMessage] = useState('')
  const borraPosition = Number(read('hillride-borra-photo-position', 66))
  const places = [
    { name: 'Araku Valley', kind: 'COFFEE · VALLEY ROADS', detail: 'Build a relaxed loop around Araku town and local coffee stops.', query: 'Araku', image: 'photo-1470770841072-f978cf4d019e', localImage: arakuRoadClouds, status: 'Route idea' },
    { name: 'Borra Caves', kind: 'CAVES · ANANTHAGIRI', detail: 'Plan a day trip from Araku and confirm cave access before setting out.', query: 'Araku', image: 'photo-1500534623283-312aade485b7', localImage: borraCanopy, status: 'Check access' },
    { name: 'Paderu', kind: 'HILL TOWN · VIEWPOINTS', detail: 'Explore the Paderu side of the district at your own pace.', query: 'Paderu', image: 'photo-1464822759023-fed622ff2c3b', localImage: paderuRoad, status: 'Route idea' },
    { name: 'Vanjangi Hills', kind: 'SUNRISE · LOCAL ADVISORY', detail: 'Check current road and visitor advisories before travelling.', query: 'Paderu', image: 'photo-1500534623283-312aade485b7', status: 'Access check required' },
  ]
  const submitReview = (event, placeName) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const updated = { ...reviews, [placeName]: { rating: Number(form.get('rating')), note: String(form.get('note')).trim(), at: Date.now() } }
    setReviews(updated)
    localStorage.setItem('hillride-place-feedback', JSON.stringify(updated))
    setReviewMessage('Thanks. Your local feedback is saved on this device.')
    setActiveReview(null)
    window.setTimeout(() => setReviewMessage(''), 2800)
  }
  return <section className="local-places section">
    <div className="section-heading"><div><div className="eyebrow"><span/> GO BEYOND THE TOWN</div><h2>Pick a place.<br/><em>We'll find a way.</em></h2></div><p className="place-intro">Local route ideas for Araku, Paderu, and nearby stops. Road access can change; check the latest local advisory before you leave.</p></div>
    <div className="place-grid">{places.map((place) => <article className="place-card" key={place.name}>
      <img className={place.name === 'Araku Valley' ? 'araku-route-image' : place.name === 'Paderu' ? 'paderu-route-image' : place.name === 'Borra Caves' ? 'borra-canopy-image' : undefined} style={place.name === 'Borra Caves' ? { objectPosition: `center ${borraPosition}%` } : undefined} src={place.localImage || photo(place.image, 700)} alt={`${place.name} tourism route in Alluri Sitharama Raju district`}/>
      <span className="place-status">{place.status}</span><div className="place-card-copy"><span>{place.kind}</span><h3>{place.name}</h3><p>{place.detail}</p><button onClick={() => onExplore(place.query)}>Find bikes nearby <Icon name="arrow" size={15}/></button><button className="review-toggle" onClick={() => setActiveReview(activeReview === place.name ? null : place.name)}>{reviews[place.name] ? `Your feedback · ${reviews[place.name].rating}/5` : 'Leave place feedback'}</button>{activeReview === place.name && <form className="place-review-form" onSubmit={(event) => submitReview(event, place.name)}><label>Visit rating<select name="rating"><option value="5">5 · Excellent</option><option value="4">4 · Good</option><option value="3">3 · Okay</option><option value="2">2 · Needs work</option><option value="1">1 · Poor</option></select></label><label>Your note<textarea name="note" maxLength="240" required placeholder="Road, access, or visit tips for others"/></label><button type="submit">Save feedback</button></form>}</div>
    </article>)}</div>
    <div className="route-hint"><Icon name="pin" size={17}/><span><strong>Route ideas are a starting point.</strong> Suggested roads, distance, weather, and local closures should be confirmed before a ride.</span>{reviewMessage && <small className="review-toast">{reviewMessage}</small>}</div>
  </section>
}

function CustomerTrips({ bookings, onCancel }) {
  return <section className="customer-trips section"><div className="section-heading"><div><div className="eyebrow"><span/> YOUR HILLRIDE PLAN</div><h2>Bookings & <em>trip details.</em></h2></div><span className="cancel-window"><Icon name="clock" size={15}/> Free cancellation for 5 minutes after booking</span></div>{bookings.length ? <div className="customer-trip-list">{bookings.map((booking) => { const canCancel = booking.status === 'Confirmed' && Date.now() <= booking.cancellableUntil; return <article className="customer-trip" key={booking.id}><div className="trip-bike-icon"><Icon name="ride" size={22}/></div><div className="trip-main"><strong>{booking.bike}</strong><span>{booking.location} → {booking.destination || 'Local ride'} · {booking.date}</span><small>{booking.rideMode === 'rider' ? 'Passenger trip with rider' : 'Self ride'} / {booking.paint || 'Deep sapphire'} / {booking.id}</small></div><div className="trip-price"><strong>{money(booking.total)}</strong><span>{booking.status}</span></div>{canCancel && <button className="small-action cancel-action" onClick={() => onCancel(booking.id)}>Cancel within 5 min</button>}</article> })}</div> : <div className="empty-panel"><span><Icon name="calendar" size={24}/></span><h3>Your next local trip starts here.</h3><p>Pick a bike and route above to see your booking details on this page.</p></div>}</section>
}

function WorkspaceTop({ eyebrow, title, subtitle }) { return <section className="workspace-hero"><div className="workspace-hero-text"><div className="eyebrow light"><span/> {eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div><div className="workspace-mark"><Icon name="ride" size={68}/><span>H / R</span></div></section> }
function Metric({ label, value, change, icon }) { return <div className="metric-card"><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon name={icon} size={17}/></span></div><strong>{value}</strong><div className="metric-bottom"><span>↗ {change}</span><small>vs. last month</small></div></div> }

export default App
