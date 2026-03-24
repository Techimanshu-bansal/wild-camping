export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer-grid">
        <div>
          <div className="footer-brand"><i className="fa-solid fa-campground"></i> WildCamp India</div>
          <p>India's premier camping &amp; glamping platform connecting adventure seekers with handpicked campsites across the Himalayas, forests, rivers, and deserts.</p>
        </div>
        <div>
          <h4>Quick Links</h4>
          <ul>
            <li><a href="#rooms">Campsites</a></li>
            <li><a href="#amenities">Experiences</a></li>
            <li><a href="#">About Us</a></li>
            <li><a href="#">Safety Policy</a></li>
          </ul>
        </div>
        <div>
          <h4>Contact Us</h4>
          <p><i className="fa-solid fa-location-dot"></i> 42, Green Valley, Sector 18, Gurugram, Haryana</p>
          <p><i className="fa-solid fa-phone"></i> +91 98765 43210</p>
          <p><i className="fa-solid fa-envelope"></i> bookings@wildcampindia.com</p>
        </div>
        <div>
          <h4>Follow Us</h4>
          <div className="social-links">
            <a href="#"><i className="fa-brands fa-facebook"></i></a>
            <a href="#"><i className="fa-brands fa-instagram"></i></a>
            <a href="#"><i className="fa-brands fa-x-twitter"></i></a>
            <a href="#"><i className="fa-brands fa-youtube"></i></a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&#169; 2026 WildCamp India. All rights reserved. | Made with ❤️ for Indian Adventurers</p>
      </div>
    </footer>
  )
}
