import React, { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';
import defaultContent from './defaultContent';
import { supabase } from './lib/supabaseClient';

const siteSlug = 'landing-page';

const deepClone = value => JSON.parse(JSON.stringify(value));

const isPlainObject = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const mergeWithDefaults = (defaults, source) => {
  if (Array.isArray(defaults)) {
    return Array.isArray(source) ? source : defaults;
  }

  if (isPlainObject(defaults)) {
    const result = { ...defaults };
    if (isPlainObject(source)) {
      Object.keys(source).forEach(key => {
        result[key] = key in defaults ? mergeWithDefaults(defaults[key], source[key]) : source[key];
      });
    }
    return result;
  }

  return source ?? defaults;
};

const upsertMetaTag = (selector, attributes) => {
  let tag = document.head.querySelector(selector);

  if (!tag) {
    tag = document.createElement('meta');
    document.head.appendChild(tag);
  }

  Object.entries(attributes).forEach(([name, value]) => {
    tag.setAttribute(name, value);
  });
};

const humanizeKey = value =>
  String(value)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^./, char => char.toUpperCase());

const formatFieldPath = path =>
  path
    .map(part => (typeof part === 'number' ? `#${part + 1}` : humanizeKey(part)))
    .join(' / ');

const collectTextFields = (node, path = []) => {
  if (typeof node === 'string') {
    return [{ path, value: node, label: formatFieldPath(path) }];
  }

  if (Array.isArray(node)) {
    return node.flatMap((item, index) => collectTextFields(item, [...path, index]));
  }

  if (isPlainObject(node)) {
    return Object.keys(node).flatMap(key => collectTextFields(node[key], [...path, key]));
  }

  return [];
};

const setValueAtPath = (target, path, value) => {
  let cursor = target;

  for (let index = 0; index < path.length - 1; index += 1) {
    cursor = cursor[path[index]];
  }

  cursor[path[path.length - 1]] = value;
};

const getSectionFromHash = hash => {
  const section = hash.replace('#', '');

  if (section === 'building' || ['about', 'services', 'why-us', 'contact'].includes(section)) {
    return 'building';
  }

  if (section === 'software-tech') return 'software-tech';
  if (section === 'healthy-home-tech') return 'healthy-home-tech';
  return 'home';
};

const SectorLanding = ({ brandName, sectors }) => (
  <main className="sector-landing">
    <div className="sector-landing-mark">{brandName}</div>
    <div className="sector-landing-content">
      <p className="sector-eyebrow">{sectors.landing.eyebrow}</p>
      <h1>{sectors.landing.title}</h1>
      <p className="sector-intro">{sectors.landing.intro}</p>
      <div className="sector-grid">
        <a className="sector-card sector-card-building" href="#building">
          <span className="sector-card-number">{sectors.building.number}</span>
          <span className="sector-card-icon">{sectors.building.icon}</span>
          <h2>{sectors.building.title}</h2>
          <p>{sectors.building.description}</p>
          <span className="sector-card-link">{sectors.building.linkLabel} <span aria-hidden="true">-&gt;</span></span>
        </a>
        <a className="sector-card sector-card-software" href="#software-tech">
          <span className="sector-card-number">{sectors.software.number}</span>
          <span className="sector-card-icon">{sectors.software.icon}</span>
          <h2>{sectors.software.title}</h2>
          <p>{sectors.software.description}</p>
          <span className="sector-card-link">{sectors.software.linkLabel} <span aria-hidden="true">-&gt;</span></span>
        </a>
        <a className="sector-card sector-card-home" href="#healthy-home-tech">
          <span className="sector-card-number">{sectors.healthyHome.number}</span>
          <span className="sector-card-icon">{sectors.healthyHome.icon}</span>
          <h2>{sectors.healthyHome.title}</h2>
          <p>{sectors.healthyHome.description}</p>
          <span className="sector-card-link">{sectors.healthyHome.linkLabel} <span aria-hidden="true">-&gt;</span></span>
        </a>
      </div>
    </div>
    <p className="sector-landing-footer">{sectors.landing.footerLocation} <span>/</span> {sectors.landing.footerCompany}</p>
  </main>
);

const SectorPlaceholder = ({ brandName, sector, accentClass }) => (
  <main className={`sector-placeholder ${accentClass}`}>
    <nav className="sector-placeholder-nav">
      <a href="#home" className="nav-logo sector-placeholder-brand">
        <img src="/logo512.png" alt={`${brandName} logo`} className="brand-logo" style={{width: 36, height: 36, objectFit: 'contain', borderRadius: 6}} />
        <span className="nav-logo-text">{brandName.split(' ')[0]} <span>{brandName.split(' ').slice(1).join(' ') || 'ltd'}</span></span>
      </a>
      <a href="#home" className="sector-back-link">{sector.shared.allSectorsLabel} <span aria-hidden="true">-&gt;</span></a>
    </nav>
    <div className="sector-placeholder-content">
      <p className="sector-eyebrow">{sector.eyebrow}</p>
      <h1>{sector.pageTitle}</h1>
      <p>{sector.pageDescription}</p>
      <div className="sector-coming-soon">{sector.shared.comingSoonLabel}</div>
      <a className="btn-primary" href="#home">{sector.shared.returnLabel}</a>
    </div>
  </main>
);

function App() {
  const [content, setContent] = useState(() => deepClone(defaultContent));
  const [activeSection, setActiveSection] = useState(() => getSectionFromHash(window.location.hash));
  const [form, setForm] = useState({ name: '', email: '', message: '', company: '' });
  const [formStartedAt, setFormStartedAt] = useState(() => Date.now());
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [jsonDraft, setJsonDraft] = useState(JSON.stringify(defaultContent, null, 2));
  const [editorView, setEditorView] = useState('form');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [loadingContent, setLoadingContent] = useState(false);
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [quoteStatus, setQuoteStatus] = useState({ type: '', message: '' });

  const closeMenu = () => setMenuOpen(false);
  const ui = content.ui || defaultContent.ui;

  useEffect(() => {
    const handleHashChange = () => setActiveSection(getSectionFromHash(window.location.hash));
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();

    setSubmittingQuote(true);
    setQuoteStatus({ type: '', message: '' });

    try {
      const response = await fetch('/api/send-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          message: form.message,
          company: form.company,
          formStartedAt,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || 'Unable to send your quote request right now.');
      }

      setQuoteStatus({
        type: 'success',
        message: 'Thanks, your quote request has been sent. We will contact you shortly.',
      });
      setForm({ name: '', email: '', message: '', company: '' });
      setFormStartedAt(Date.now());
    } catch (error) {
      setQuoteStatus({
        type: 'error',
        message: error.message || 'Unable to send your quote request right now.',
      });
    } finally {
      setSubmittingQuote(false);
    }
  };

  const loadContentFromDatabase = useCallback(async () => {
    if (!supabase) return;

    setLoadingContent(true);
    const { data, error } = await supabase.rpc('kevinsons_get_site_content', {
      p_slug: siteSlug,
    });

    if (error) {
      setStatus(`${ui.admin.statuses.contentLoadFailedPrefix} ${error.message}`);
      setLoadingContent(false);
      return;
    }

    if (data) {
      const mergedContent = mergeWithDefaults(defaultContent, data);
      setContent(mergedContent);
      setJsonDraft(JSON.stringify(mergedContent, null, 2));
      setStatus('');
    }

    setLoadingContent(false);
  }, [ui.admin.statuses.contentLoadFailedPrefix]);

  useEffect(() => {
    loadContentFromDatabase();
  }, [loadContentFromDatabase]);

  useEffect(() => {
    if (!supabase) {
      setIsAdmin(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session ?? null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !session) {
      setIsAdmin(false);
      return;
    }

    const loadProfile = async () => {
      const { data, error } = await supabase.rpc('kevinsons_is_admin');

      if (error) {
        setIsAdmin(false);
        setStatus(`${ui.admin.statuses.adminCheckFailedPrefix} ${error.message}`);
        return;
      }

      const userIsAdmin = Boolean(data);
      setIsAdmin(userIsAdmin);

      if (userIsAdmin) {
        loadContentFromDatabase();
      } else {
        setStatus(ui.admin.statuses.notAdminText);
      }
    };

    loadProfile();
  }, [loadContentFromDatabase, session, ui.admin.statuses.adminCheckFailedPrefix, ui.admin.statuses.notAdminText]);

  useEffect(() => {
    if (!isAdmin) {
      setAdminOpen(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    const { seo } = content;
    if (seo?.title) {
      document.title = seo.title;
    }

    if (seo?.description) {
      upsertMetaTag('meta[name="description"]', { name: 'description', content: seo.description });
      upsertMetaTag('meta[property="og:description"]', { property: 'og:description', content: seo.description });
      upsertMetaTag('meta[name="twitter:description"]', { name: 'twitter:description', content: seo.description });
    }

    if (seo?.keywords) {
      upsertMetaTag('meta[name="keywords"]', { name: 'keywords', content: seo.keywords });
    }

    if (seo?.title) {
      upsertMetaTag('meta[property="og:title"]', { property: 'og:title', content: seo.title });
      upsertMetaTag('meta[name="twitter:title"]', { name: 'twitter:title', content: seo.title });
    }
  }, [content]);

  const handleLogin = async e => {
    e.preventDefault();

    if (!supabase) {
      setStatus(ui.admin.statuses.supabaseMissingSetupText);
      return;
    }

    setStatus(ui.admin.statuses.signingIn);
    const { error } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password: authPassword,
    });

    if (error) {
      setStatus(error.message);
      return;
    }

    setStatus(ui.admin.statuses.signedInChecking);
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setStatus(ui.admin.statuses.signedOut);
    setIsAdmin(false);
    setAdminOpen(false);
  };

  const handleSaveContent = async () => {
    if (!supabase) {
      setStatus(ui.admin.statuses.supabaseNotConfigured);
      return;
    }

    let parsed;

    try {
      parsed = JSON.parse(jsonDraft);
    } catch (error) {
      setStatus(`${ui.admin.statuses.invalidJsonPrefix} ${error.message}`);
      return;
    }

    setSaving(true);
    setStatus(ui.admin.statuses.savingContent);

    const { error } = await supabase.rpc('kevinsons_upsert_site_content', {
      p_slug: siteSlug,
      p_content: parsed,
    });

    if (error) {
      setStatus(`${ui.admin.statuses.saveFailedPrefix} ${error.message}`);
      setSaving(false);
      return;
    }

    const mergedContent = mergeWithDefaults(defaultContent, parsed);
    setContent(mergedContent);
    setJsonDraft(JSON.stringify(mergedContent, null, 2));
    setSaving(false);
    setStatus(ui.admin.statuses.savedSuccess);
  };

  const resetDraftToCurrent = () => {
    setJsonDraft(JSON.stringify(content, null, 2));
    setStatus(ui.admin.statuses.draftReset);
  };

  const parsedDraft = useMemo(() => {
    try {
      return JSON.parse(jsonDraft);
    } catch {
      return null;
    }
  }, [jsonDraft]);

  const editableTextFields = useMemo(
    () => (parsedDraft ? collectTextFields(parsedDraft) : []),
    [parsedDraft],
  );

  const handleTextFieldChange = (path, value) => {
    if (!parsedDraft) return;

    const nextDraft = deepClone(parsedDraft);
    setValueAtPath(nextDraft, path, value);
    setJsonDraft(JSON.stringify(nextDraft, null, 2));
  };

  const navBrandParts = content.brand.name.split(' ');
  const navBrandPrimary = navBrandParts[0];
  const navBrandSecondary = navBrandParts.slice(1).join(' ') || 'ltd';
  const adminButtonLabel = session ? (isAdmin ? ui.admin.buttonLabels.panel : ui.admin.buttonLabels.access) : ui.admin.buttonLabels.login;

  if (activeSection === 'home') {
    return <SectorLanding brandName={content.brand.name} sectors={content.sectors} />;
  }

  if (activeSection === 'software-tech') {
    return (
      <SectorPlaceholder
        brandName={content.brand.name}
        sector={{ ...content.sectors.software, shared: content.sectors.shared }}
        accentClass="sector-placeholder-software"
      />
    );
  }

  if (activeSection === 'healthy-home-tech') {
    return (
      <SectorPlaceholder
        brandName={content.brand.name}
        sector={{ ...content.sectors.healthyHome, shared: content.sectors.shared }}
        accentClass="sector-placeholder-home"
      />
    );
  }

  return (
    <div>
      <button className="admin-fab" onClick={() => setAdminOpen(true)}>
        {adminButtonLabel}
      </button>

      <nav className="nav">
        <a href="#home" className="nav-logo" onClick={closeMenu}>
          <img src="/logo512.png" alt={content.brand.logoAlt} className="brand-logo" style={{width: 36, height: 36, objectFit: 'contain', borderRadius: 6}} />
          <span className="nav-logo-text">{navBrandPrimary} <span>{navBrandSecondary}</span></span>
        </a>

        <div className="nav-links">
          {content.navLinks.map(link => (
            <a key={link.href} href={link.href}>{link.label}</a>
          ))}
          <a href="#contact" className="nav-cta">{content.navigation.cta}</a>
        </div>

        <button
          className={`hamburger${menuOpen ? ' open' : ''}`}
          onClick={() => setMenuOpen(o => !o)}
          aria-label={ui.common.toggleMenuAriaLabel}
        >
          <span /><span /><span />
        </button>
      </nav>

      <div className={`mobile-menu${menuOpen ? ' active' : ''}`}>
        <button className="mobile-menu-close" onClick={closeMenu} aria-label={ui.common.closeMenuAriaLabel}>✕</button>
        <div className="mobile-menu-logo">
          <img src="/logo512.png" alt={content.brand.logoAlt} className="brand-logo" style={{width: 52, height: 52, objectFit: 'contain', borderRadius: 8}} />
          <span style={{color: '#fff', fontWeight: 900, fontSize: '1.3rem'}}>{navBrandPrimary} <span style={{color: '#2f5d43'}}>{navBrandSecondary}</span></span>
        </div>
        <nav className="mobile-menu-links">
          {content.navLinks.map(link => (
            <a key={link.href} href={link.href} onClick={closeMenu}>{link.label}</a>
          ))}
        </nav>
        <div className="mobile-menu-services">
          <p className="mobile-menu-services-title">{content.navigation.servicesTitle}</p>
          {content.services.map(service => (
            <a key={service.title} href="#services" className="mobile-menu-service-item" onClick={closeMenu}>
              <span>{service.icon}</span>{service.title}
            </a>
          ))}
        </div>
        <a href="#contact" className="btn-primary mobile-menu-cta" onClick={closeMenu}>{content.navigation.mobileCta}</a>
        <div className="mobile-menu-contact">
          <a href={`tel:${content.contact.phone.replace(/\s+/g, '')}`}>📞 {content.contact.phone}</a>
          <a href={`mailto:${content.contact.email}`}>✉ {content.contact.email}</a>
        </div>
      </div>
      {menuOpen && <div className="mobile-menu-backdrop" onClick={closeMenu} />}

      <section className="hero" id="hero">
        <div style={{position: 'relative', zIndex: 1, maxWidth: 760, margin: '0 auto'}}>
          <div className="hero-badge">{content.hero.badge}</div>
          <h1 className="hero-title">
            {content.hero.titleLine1}<br /><span>{content.hero.titleLine2}</span>
          </h1>
          <p className="hero-sub">
            {content.hero.subtitle}
          </p>
          <div className="hero-buttons">
            <a href="#contact" className="btn-primary">{content.hero.primaryCta}</a>
            <a href="#services" className="btn-secondary">{content.hero.secondaryCta}</a>
          </div>
        </div>
      </section>

      <div className="stats-bar">
        {content.stats.map(stat => (
          <div className="stat-item" key={stat.label}>
            <div className="stat-number">{stat.number}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      <section className="section" id="about">
        <div className="section-inner">
          <span className="section-tag">{content.about.tag}</span>
          <h2 className="section-title">{content.about.title.split(' ')[0]} <span>{content.about.title.split(' ').slice(1).join(' ')}</span></h2>
          <p className="section-desc">
            {content.about.intro}
          </p>
          <div className="about-grid">
            <div className="about-visual">
              <img src="/logo512.png" alt={content.brand.logoAlt} className="about-logo-image brand-logo" />
            </div>
            <div>
              <p style={{color: '#c1c8c2', lineHeight: 1.75, fontSize: '1.02rem'}}>
                {content.about.body}
              </p>
              <ul className="about-checkmarks">
                {content.about.bullets.map(item => (
                  <li key={item}><span className="check-icon">✓</span>{item}</li>
                ))}
              </ul>
              {content.about.profileLinkUrl && (
                <a
                  href={content.about.profileLinkUrl}
                  className="btn-secondary"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-block', marginTop: 12 }}
                >
                  {content.about.profileLinkLabel || 'View Company Profile'}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section services-section" id="services">
        <div className="section-inner">
          <span className="section-tag">{content.servicesSection.tag}</span>
          <h2 className="section-title">{content.servicesSection.title.split(' ')[0]} <span>{content.servicesSection.title.split(' ').slice(1).join(' ')}</span></h2>
          <p className="section-desc">
            {content.servicesSection.description}
          </p>
          <div className="services-grid">
            {content.services.map(service => (
              <div className="service-card" key={service.title}>
                <span className="service-icon">{service.icon}</span>
                <h4>{service.title}</h4>
                <p>{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="why-us">
        <div className="section-inner" style={{textAlign: 'center'}}>
          <span className="section-tag">{content.why.tag}</span>
          <h2 className="section-title" style={{margin: '0 auto 12px'}}>{content.why.title.split(' ')[0]} <span>{content.why.title.split(' ').slice(1).join(' ')}</span></h2>
          <p className="section-desc" style={{margin: '0 auto'}}>
            {content.why.description}
          </p>
          <div className="why-grid">
            {content.why.cards.map(card => (
              <div className="why-card" key={card.title}>
                <div className="why-icon">{card.icon}</div>
                <h4>{card.title}</h4>
                <p>{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section contact-section" id="contact">
        <div className="section-inner">
          <span className="section-tag">{content.contact.tag}</span>
          <h2 className="section-title">{content.contact.title.split(' ')[0]} <span>{content.contact.title.split(' ').slice(1).join(' ')}</span></h2>
          <p className="section-desc">
            {content.contact.description}
          </p>
          <div className="contact-grid">
            <div>
              <div className="contact-item">
                <div className="contact-icon-wrap">📧</div>
                <div>
                  <div className="contact-item-title">{content.contact.emailLabel}</div>
                  <div className="contact-item-value">
                    <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>
                  </div>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-icon-wrap">📞</div>
                <div>
                  <div className="contact-item-title">{content.contact.phoneLabel}</div>
                  <div className="contact-item-value">
                    <a href={`tel:${content.contact.phone.replace(/\s+/g, '')}`}>{content.contact.phone}</a>
                  </div>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-icon-wrap">📍</div>
                <div>
                  <div className="contact-item-title">{content.contact.locationLabel}</div>
                  <div className="contact-item-value">{content.contact.location}</div>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-icon-wrap">🕐</div>
                <div>
                  <div className="contact-item-title">{content.contact.hoursLabel}</div>
                  <div className="contact-item-value">{content.contact.hours}</div>
                </div>
              </div>
            </div>
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-trap" aria-hidden="true">
                <label htmlFor="company">Do not fill this field</label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  tabIndex="-1"
                  autoComplete="off"
                  value={form.company}
                  onChange={handleChange}
                />
              </div>
              <input
                type="text"
                name="name"
                placeholder={ui.contactForm.namePlaceholder}
                value={form.name}
                onChange={handleChange}
                required
              />
              <input
                type="email"
                name="email"
                placeholder={ui.contactForm.emailPlaceholder}
                value={form.email}
                onChange={handleChange}
                required
              />
              <textarea
                name="message"
                placeholder={ui.contactForm.messagePlaceholder}
                value={form.message}
                onChange={handleChange}
                required
              />
              <button type="submit" className="btn-primary" disabled={submittingQuote}>
                {submittingQuote ? 'Sending request...' : content.contact.submitLabel}
              </button>
              {quoteStatus.message && (
                <p className={`quote-status ${quoteStatus.type === 'success' ? 'success' : 'error'}`}>
                  {quoteStatus.message}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-top">
          {content.footer.links.map(link => (
            <a key={link.href} href={link.href}>{link.label}</a>
          ))}
          <a href={`tel:${content.footer.phone.replace(/\s+/g, '')}`}>{content.footer.phone}</a>
        </div>
        <div className="footer-divider" />
        <div>&copy; {new Date().getFullYear()} {content.brand.name}. {ui.common.footerRightsText}</div>
      </footer>

      {adminOpen && (
        <div className="admin-panel-overlay" onClick={() => setAdminOpen(false)}>
          <div className="admin-panel" onClick={e => e.stopPropagation()}>
            <div className="admin-panel-header">
              <div>
                <h3>{ui.admin.panelTitle}</h3>
                <p>{ui.admin.panelDescription}</p>
              </div>
              <button className="mobile-menu-close" onClick={() => setAdminOpen(false)} aria-label={ui.common.closeAdminPanelAriaLabel}>✕</button>
            </div>

            {!supabase && (
              <div className="admin-note">
                {ui.admin.supabaseMissingNote}
              </div>
            )}

            {status && <div className="admin-status">{status}</div>}
            {loadingContent && <div className="admin-status">{ui.admin.loadingContentLabel}</div>}

            {!session ? (
              <form className="admin-form" onSubmit={handleLogin}>
                <label>
                  {ui.admin.auth.emailLabel}
                  <input
                    type="email"
                    value={authEmail}
                    onChange={e => setAuthEmail(e.target.value)}
                    placeholder={ui.admin.auth.emailPlaceholder}
                    required
                  />
                </label>
                <label>
                  {ui.admin.auth.passwordLabel}
                  <input
                    type="password"
                    value={authPassword}
                    onChange={e => setAuthPassword(e.target.value)}
                    placeholder={ui.admin.auth.passwordPlaceholder}
                    required
                  />
                </label>
                <div className="admin-actions">
                  <button type="submit" className="btn-primary">{ui.admin.auth.signInButton}</button>
                </div>
              </form>
            ) : !isAdmin ? (
              <div className="admin-note">
                {ui.admin.notLinkedNote}
              </div>
            ) : (
              <div className="admin-editor">
                <div className="admin-editor-toggle">
                  <button
                    type="button"
                    className={`btn-secondary${editorView === 'form' ? ' active' : ''}`}
                    onClick={() => setEditorView('form')}
                  >
                    Form Editor
                  </button>
                  <button
                    type="button"
                    className={`btn-secondary${editorView === 'json' ? ' active' : ''}`}
                    onClick={() => setEditorView('json')}
                  >
                    JSON Editor
                  </button>
                </div>

                {editorView === 'form' ? (
                  parsedDraft ? (
                    <div className="admin-form-grid">
                      {editableTextFields.map(field => {
                        const fieldKey = field.path.join('.');
                        const isLongText = field.value.length > 90 || field.value.includes('\n');

                        return (
                          <label key={fieldKey} className="admin-form-field">
                            <span>{field.label}</span>
                            {isLongText ? (
                              <textarea
                                value={field.value}
                                onChange={event => handleTextFieldChange(field.path, event.target.value)}
                              />
                            ) : (
                              <input
                                type="text"
                                value={field.value}
                                onChange={event => handleTextFieldChange(field.path, event.target.value)}
                              />
                            )}
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="admin-note">
                      Form editor is unavailable while JSON is invalid. Switch to JSON Editor, fix syntax, then return to Form Editor.
                    </div>
                  )
                ) : (
                  <textarea
                    className="admin-textarea"
                    value={jsonDraft}
                    onChange={e => setJsonDraft(e.target.value)}
                    spellCheck="false"
                  />
                )}

                <div className="admin-actions">
                  <button type="button" className="btn-secondary" onClick={resetDraftToCurrent}>{ui.admin.actions.resetDraft}</button>
                  <button type="button" className="btn-secondary" onClick={loadContentFromDatabase}>{ui.admin.actions.reloadFromDb}</button>
                  <button type="button" className="btn-primary" onClick={handleSaveContent} disabled={saving}>
                    {saving ? ui.admin.actions.saving : ui.admin.actions.saveChanges}
                  </button>
                  <button type="button" className="btn-secondary" onClick={handleLogout}>{ui.admin.actions.signOut}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;