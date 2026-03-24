import { useState, useEffect, useCallback } from 'react'

const TESTIMONIALS = [
  { name: 'Arjun Sharma',  role: 'Adventure Enthusiast, Delhi',   rating: 5, avatar: 'AS', text: 'The Alpine Base Camp in Manali was absolutely magical! Waking up to snow-capped Himalayas and a hot cup of chai — an experience I will never forget. WildCamp India is simply the best!' },
  { name: 'Priya Nair',    role: 'Family Trip, Bengaluru',         rating: 5, avatar: 'PN', text: 'We booked the Jungle Glamping Suite in Corbett for our family vacation. Spotting a tiger from the private deck while sipping masala chai — it honestly does not get better than this!' },
  { name: 'Rahul Verma',   role: 'Solo Traveler, Mumbai',          rating: 5, avatar: 'RV', text: 'Riverside Adventure Camp in Rishikesh was the perfect solo escape. The bonfire nights, river rafting, yoga at sunrise, and the staff felt like family. Highly recommend!' },
  { name: 'Sneha Kapoor',  role: "Couple's Getaway, Pune",         rating: 5, avatar: 'SK', text: 'The Himalayan High Camp in Spiti Valley was a dream come true for us. The silence, the stars, the Milky Way stretching across the sky — pure bliss. Already planning our next trip!' },
  { name: 'Vikram Reddy',  role: 'Outdoor Blogger, Hyderabad',     rating: 4, avatar: 'VR', text: 'Desert Star Camp in Jaisalmer blew my mind. Camel rides at dusk, Rajasthani folk music around the fire, and sleeping under a billion stars in the Thar Desert — absolutely incredible!' },
]

function Stars({ rating }) {
  return (
    <div className="t-stars">
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className={i < rating ? 'fa-solid fa-star' : 'fa-regular fa-star'}></i>
      ))}
    </div>
  )
}

export default function Testimonials() {
  const [current, setCurrent] = useState(0)

  const goTo = useCallback((index) => {
    setCurrent(((index % TESTIMONIALS.length) + TESTIMONIALS.length) % TESTIMONIALS.length)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => goTo(current + 1), 5000)
    return () => clearInterval(timer)
  }, [current, goTo])

  const t = TESTIMONIALS[current]

  return (
    <section className="testimonials">
      <h2 className="section-title">What Our Guests Say</h2>
      <div className="testimonials-wrapper">
        <button className="t-arrow t-prev" onClick={() => goTo(current - 1)} aria-label="Previous">
          <i className="fa-solid fa-chevron-left"></i>
        </button>

        <div className="testimonials-track" id="testimonials-track">
          <div className="testimonial-card active">
            <Stars rating={t.rating} />
            <p className="t-text">"{t.text}"</p>
            <div className="t-author">
              <div className="t-avatar">{t.avatar}</div>
              <div>
                <div className="t-name">{t.name}</div>
                <div className="t-role">{t.role}</div>
              </div>
            </div>
          </div>
        </div>

        <button className="t-arrow t-next" onClick={() => goTo(current + 1)} aria-label="Next">
          <i className="fa-solid fa-chevron-right"></i>
        </button>
      </div>

      <div className="testimonial-dots" id="testimonial-dots">
        {TESTIMONIALS.map((_, i) => (
          <button
            key={i}
            className={`t-dot${i === current ? ' active' : ''}`}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </section>
  )
}
