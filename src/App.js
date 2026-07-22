
import React, { useState } from 'react';
import './App.css';

const services = [
  {
    icon: '🏠',
    title: 'General Property Maintenance',
    desc: 'Complete upkeep services to keep homes and business premises in excellent condition.',
  },
  {
    icon: '🧰',
    title: 'Repairs and Fixes',
    desc: 'Fast, reliable repairs for everyday maintenance issues around your property.',
  },
  {
    icon: '🪚',
    title: 'Carpentry and Joinery',
    desc: 'Practical carpentry support for doors, fittings, frames, and general timber repairs.',
  },
  {
    icon: '🖌️',
    title: 'Painting and Touch-Ups',
    desc: 'Interior and exterior painting, patching, and finishing to refresh your spaces.',
  },
  {
    icon: '🚿',
    title: 'Plumbing Maintenance',
    desc: 'Routine plumbing maintenance and minor fixes to prevent costly future problems.',
  },
  {
    icon: '🧹',
    title: 'Interior and Exterior Upkeep',
    desc: 'Scheduled maintenance services for both indoor and outdoor areas.',
  },
  {
    icon: '🛡️',
    title: 'Safety Inspections',
    desc: 'Detailed property checks to identify risks and keep spaces safe and compliant.',
  },
  {
    icon: '🚨',
    title: '24/7 Emergency Maintenance',
    desc: 'Round-the-clock support for urgent maintenance issues when you need help most.',
  },
];

const navLinks = [
  { href: '#about',   label: 'About' },
  { href: '#services', label: 'Services' },
  { href: '#why-us',  label: 'Why Us' },
  { href: '#contact', label: 'Contact Us' },
];

function App() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = e => {
    e.preventDefault();
    window.location.href = `mailto:info@kevinsons.co.nz?subject=Quote Request from ${encodeURIComponent(form.name)}&body=${encodeURIComponent(form.message + '\n\nReply to: ' + form.email)}`;
  };

  return (
    <div>
      {/* ── NAV ── */}
      <nav className="nav">
        <a href="#hero" className="nav-logo" onClick={closeMenu}>
          <span className="nav-logo-icon">🛠️</span>
          <span className="nav-logo-text">Kevinsons <span>Maintenance</span></span>
        </a>

        {/* Desktop links */}
        <div className="nav-links">
          {navLinks.map(l => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
          <a href="#contact" className="nav-cta">Get a Quote</a>
        </div>

        {/* Hamburger button */}
        <button
          className={`hamburger${menuOpen ? ' open' : ''}`}
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Toggle menu"
        >
          <span /><span /><span />
        </button>
      </nav>

      {/* ── MOBILE MENU OVERLAY ── */}
      <div className={`mobile-menu${menuOpen ? ' active' : ''}`}>
        <button className="mobile-menu-close" onClick={closeMenu} aria-label="Close menu">✕</button>
        <div className="mobile-menu-logo">
          <span style={{fontSize: '2rem', filter: 'drop-shadow(0 0 10px #fbb040)'}}>🛠️</span>
          <span style={{color: '#fff', fontWeight: 900, fontSize: '1.3rem'}}>Kevinsons <span style={{color: '#fbb040'}}>Maintenance</span></span>
        </div>
        <nav className="mobile-menu-links">
          {navLinks.map(l => (
            <a key={l.href} href={l.href} onClick={closeMenu}>{l.label}</a>
          ))}
        </nav>
        <div className="mobile-menu-services">
          <p className="mobile-menu-services-title">Our Services</p>
          {services.map(s => (
            <a key={s.title} href="#services" className="mobile-menu-service-item" onClick={closeMenu}>
              <span>{s.icon}</span>{s.title}
            </a>
          ))}
        </div>
        <a href="#contact" className="btn-primary mobile-menu-cta" onClick={closeMenu}>Request a Free Quote</a>
        <div className="mobile-menu-contact">
          <a href="tel:+64273425539">📞 027 342 5539</a>
          <a href="mailto:info@kevinsons.co.nz">✉ info@kevinsons.co.nz</a>
        </div>
      </div>
      {menuOpen && <div className="mobile-menu-backdrop" onClick={closeMenu} />}

      {/* ── HERO ── */}
      <section className="hero" id="hero">
        <div style={{position: 'relative', zIndex: 1, maxWidth: 760, margin: '0 auto'}}>
          <div className="hero-badge">Auckland's Trusted Maintenance Company</div>
          <h1 className="hero-title">
            Complete Maintenance Solutions,<br /><span>Every Time.</span>
          </h1>
          <p className="hero-sub">
            Reliable, skilled, and local. Serving Auckland for all residential and commercial maintenance needs.
          </p>
          <div className="hero-buttons">
            <a href="#contact" className="btn-primary">Request a Free Quote</a>
            <a href="#services" className="btn-secondary">View Our Services</a>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <div className="stats-bar">
        <div className="stat-item">
          <div className="stat-number">5+</div>
          <div className="stat-label">Years Experience</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">100+</div>
          <div className="stat-label">Projects Completed</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">100%</div>
          <div className="stat-label">Trusted Team</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">24/7</div>
          <div className="stat-label">Support Available</div>
        </div>
      </div>

      {/* ── ABOUT ── */}
      <section className="section" id="about">
        <div className="section-inner">
          <span className="section-tag">Who We Are</span>
          <h2 className="section-title">Auckland's Local <span>Maintenance Experts</span></h2>
          <p className="section-desc">
            Kevinsons is a locally owned and operated business delivering dependable maintenance services throughout Auckland.
          </p>
          <div className="about-grid">
            <div className="about-visual">🛠️</div>
            <div>
              <p style={{color: '#2d4f63', lineHeight: 1.75, fontSize: '1.02rem'}}>
                Our experienced maintenance team supports both residential and commercial properties, prioritising quality, safety, and customer satisfaction on every job. From small repairs to ongoing upkeep, we bring the same commitment to excellence.
              </p>
              <ul className="about-checkmarks">
                <li><span className="check-icon">✓</span>Skilled, multi-trade maintenance professionals</li>
                <li><span className="check-icon">✓</span>Competitive, transparent pricing</li>
                <li><span className="check-icon">✓</span>On time, every time — we respect your schedule</li>
                <li><span className="check-icon">✓</span>All work backed by a workmanship guarantee</li>
                <li><span className="check-icon">✓</span>Servicing all of Auckland and surrounding areas</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section className="section services-section" id="services">
        <div className="section-inner">
          <span className="section-tag">What We Do</span>
          <h2 className="section-title">Our <span>Services</span></h2>
          <p className="section-desc">
            From routine upkeep to urgent repairs, we cover all aspects of residential and commercial maintenance work.
          </p>
          <div className="services-grid">
            {services.map(s => (
              <div className="service-card" key={s.title}>
                <span className="service-icon">{s.icon}</span>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY US ── */}
      <section className="section" id="why-us">
        <div className="section-inner" style={{textAlign: 'center'}}>
          <span className="section-tag">Why Choose Us</span>
          <h2 className="section-title" style={{margin: '0 auto 12px'}}>The Kevinsons <span>Difference</span></h2>
          <p className="section-desc" style={{margin: '0 auto'}}>
            We're your reliable long-term maintenance partner.
          </p>
          <div className="why-grid">
            <div className="why-card">
              <div className="why-icon">🏆</div>
              <h4>Trusted &amp; Experienced</h4>
              <p>Our team brings practical, hands-on experience to every task, ensuring consistent quality on every job.</p>
            </div>
            <div className="why-card">
              <div className="why-icon">⚙️</div>
              <h4>Quality Workmanship</h4>
              <p>We take pride in clean, tidy, and dependable maintenance work — done right the first time.</p>
            </div>
            <div className="why-card">
              <div className="why-icon">📞</div>
              <h4>Always Available</h4>
              <p>Maintenance issues don't keep business hours. Our team is on call 24/7 for urgent situations.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section className="section contact-section" id="contact">
        <div className="section-inner">
          <span className="section-tag">Get In Touch</span>
          <h2 className="section-title">Request a <span>Free Quote</span></h2>
          <p className="section-desc">
            Ready to get started? Reach out today — we'll get back to you promptly.
          </p>
          <div className="contact-grid">
            <div>
              <div className="contact-item">
                <div className="contact-icon-wrap">📧</div>
                <div>
                  <div className="contact-item-title">Email</div>
                  <div className="contact-item-value">
                    <a href="mailto:info@kevinsons.co.nz">info@kevinsons.co.nz</a>
                  </div>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-icon-wrap">📞</div>
                <div>
                  <div className="contact-item-title">Phone</div>
                  <div className="contact-item-value">
                    <a href="tel:+64273425539">027 342 5539</a>
                  </div>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-icon-wrap">📍</div>
                <div>
                  <div className="contact-item-title">Location</div>
                  <div className="contact-item-value">Auckland, New Zealand</div>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-icon-wrap">🕐</div>
                <div>
                  <div className="contact-item-title">Hours</div>
                  <div className="contact-item-value">Mon–Fri 7am–6pm &amp; 24/7 Emergencies</div>
                </div>
              </div>
            </div>
            <form className="contact-form" onSubmit={handleSubmit}>
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                value={form.name}
                onChange={handleChange}
                required
              />
              <input
                type="email"
                name="email"
                placeholder="Your Email"
                value={form.email}
                onChange={handleChange}
                required
              />
              <textarea
                name="message"
                placeholder="Describe your job or question..."
                value={form.message}
                onChange={handleChange}
                required
              />
              <button type="submit" className="btn-primary">Send Message →</button>
            </form>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="footer-top">
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#why-us">Why Us</a>
          <a href="#contact">Contact</a>
          <a href="tel:+64273425539">027 342 5539</a>
        </div>
        <div className="footer-divider" />
        <div>&copy; {new Date().getFullYear()} Kevinsons. All Rights Reserved.</div>
      </footer>
    </div>
  );
}

export default App;
