import Navbar              from '../components/Navbar'
import MobileDrawer        from '../components/MobileDrawer'
import Hero                from '../components/Hero'
import Stats               from '../components/Stats'
import Amenities           from '../components/Amenities'
import Rooms               from '../components/Rooms'
import Testimonials        from '../components/Testimonials'
import Footer              from '../components/Footer'
import BookingModal        from '../components/modals/BookingModal'
import CampsiteDetailsModal from '../components/modals/CampsiteDetailsModal'
import SuccessModal        from '../components/modals/SuccessModal'
import LoginModal          from '../components/modals/LoginModal'
import Toast               from '../components/Toast'
import BackToTop           from '../components/BackToTop'

export default function Home() {
  return (
    <>
      <Navbar />
      <MobileDrawer />
      <Hero />
      <Stats />
      <Amenities />
      <Rooms />
      <Testimonials />
      <Footer />

      {/* Modals */}
      <BookingModal />
      <CampsiteDetailsModal />
      <SuccessModal />
      <LoginModal />

      {/* Global UI */}
      <Toast />
      <BackToTop />
    </>
  )
}
