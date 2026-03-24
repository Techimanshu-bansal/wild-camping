import { useApp } from '../context/AppContext'

export default function MobileDrawer() {
  const { menuOpen, toggleMenu, openModal } = useApp()

  return (
    <>
      <div className={`mobile-drawer${menuOpen ? ' open' : ''}`} id="mobile-drawer">
        <div className="drawer-header">
          <div className="nav-brand">
            <i className="fa-solid fa-campground"></i>
            <span>WildCamp India</span>
          </div>
          <button className="drawer-close" onClick={toggleMenu}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
        <ul className="drawer-links">
          <li>
            <a href="#rooms" onClick={toggleMenu}>
              <i className="fa-solid fa-campground"></i> Campsites
            </a>
          </li>
          <li>
            <a href="#amenities" onClick={toggleMenu}>
              <i className="fa-solid fa-person-hiking"></i> Experiences
            </a>
          </li>
          <li>
            <a href="#contact" onClick={toggleMenu}>
              <i className="fa-solid fa-envelope"></i> Contact
            </a>
          </li>
        </ul>
        <button
          className="btn-nav drawer-signin"
          onClick={() => { toggleMenu(); setTimeout(() => openModal('login'), 300) }}
        >
          <i className="fa-solid fa-user"></i> Sign In
        </button>
      </div>
      <div
        className={`drawer-overlay${menuOpen ? ' active' : ''}`}
        onClick={toggleMenu}
      />
    </>
  )
}
