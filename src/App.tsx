import { useEffect, useRef, useState } from "react";

const navItems = [
  ["Accueil", "accueil"],
  ["Galerie photos", "galerie"],
  ["Date", "date"],
  ["Lieu", "lieu"],
  ["Notre histoire", "histoire"],
  ["Signature", "signature"],
] as const;

const gallery = [
  { src: "/assets/gallery-1.jpg", position: "50% 22%", label: "L’élégance d’un instant" },
  { src: "/assets/gallery-2.jpg", position: "50% 22%", label: "Main dans la main" },
  { src: "/assets/gallery-3.jpg", position: "50% 22%", label: "Nos promesses" },
  { src: "/assets/gallery-4.jpg", position: "50% 25%", label: "Pour toujours" },
  { src: "/assets/gallery-5.jpg", position: "50% 25%", label: "Un amour éternel" },
];

function Icon({
  name,
  size = 20,
}: {
  name: "arrow" | "calendar" | "close" | "location" | "menu" | "music" | "pause";
  size?: number;
}) {
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    calendar: <><path d="M3 5h18v16H3z" /><path d="M7 3v4M17 3v4M3 10h18" /></>,
    close: <><path d="m5 5 14 14M19 5 5 19" /></>,
    location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    music: <><path d="M9 18V5l10-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="16" cy="16" r="3" /></>,
    pause: <><path d="M8 5v14M16 5v14" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function createMusic() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const context = new AudioCtx();
  const master = context.createGain();
  master.gain.value = 0.035;
  master.connect(context.destination);
  const frequencies = [220, 277.18, 329.63, 415.3];
  const nodes = frequencies.map((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = index % 2 ? "sine" : "triangle";
    oscillator.frequency.value = frequency / (index > 1 ? 2 : 1);
    gain.gain.value = 0.07;
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start();
    return oscillator;
  });
  return { context, nodes };
}

declare global {
  interface Window {
    webkitAudioContext: typeof AudioContext;
  }
}

const doorParticles = [
  { left: "28%", top: "74%", delay: "0s", duration: "4.2s", size: 3 },
  { left: "36%", top: "62%", delay: "0.4s", duration: "4.8s", size: 2 },
  { left: "44%", top: "76%", delay: "0.2s", duration: "3.9s", size: 3 },
  { left: "51%", top: "68%", delay: "0.7s", duration: "4.5s", size: 4 },
  { left: "58%", top: "72%", delay: "0.1s", duration: "4.1s", size: 2 },
  { left: "66%", top: "64%", delay: "0.5s", duration: "4.6s", size: 3 },
  { left: "33%", top: "48%", delay: "0.3s", duration: "4.4s", size: 2 },
  { left: "48%", top: "42%", delay: "0.6s", duration: "5.0s", size: 3 },
  { left: "61%", top: "50%", delay: "0.2s", duration: "4.3s", size: 2 },
  { left: "41%", top: "30%", delay: "0.8s", duration: "4.7s", size: 3 },
  { left: "55%", top: "33%", delay: "0.4s", duration: "4.0s", size: 2 },
  { left: "49%", top: "56%", delay: "0.9s", duration: "4.4s", size: 3 },
];

const coupleParticles = [
  { left: "10%", top: "24%", delay: "0.2s", duration: "5.2s", size: 3 },
  { left: "16%", top: "62%", delay: "0.9s", duration: "4.8s", size: 2 },
  { left: "22%", top: "40%", delay: "1.4s", duration: "5.6s", size: 3 },
  { left: "78%", top: "36%", delay: "0.5s", duration: "5.0s", size: 3 },
  { left: "85%", top: "58%", delay: "1.1s", duration: "4.6s", size: 2 },
  { left: "90%", top: "28%", delay: "1.6s", duration: "5.4s", size: 3 },
  { left: "14%", top: "80%", delay: "0.7s", duration: "4.9s", size: 2 },
  { left: "84%", top: "78%", delay: "1.3s", duration: "5.1s", size: 3 },
];

export default function App() {
  const [doorStage, setDoorStage] = useState<"closed" | "opening" | "couple" | "entered">("closed");
  const [exitingIntro, setExitingIntro] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [activePhoto, setActivePhoto] = useState(2);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const entered = doorStage === "entered";

  useEffect(() => {
    document.body.style.overflow = entered ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [entered]);

  useEffect(() => {
    if (doorStage !== "opening") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setDoorStage("couple"), reduced ? 550 : 1900);
    return () => window.clearTimeout(timer);
  }, [doorStage]);

  useEffect(() => {
    if (!exitingIntro) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setDoorStage("entered"), reduced ? 350 : 850);
    return () => window.clearTimeout(timer);
  }, [exitingIntro]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightbox(null);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  const getAudio = () => {
    if (!audioRef.current) {
      const audio = new Audio("/WhatsApp%20Video%202026-12-14%20at%2017.50.53.mp4");
      audio.loop = true;
      audio.volume = 0.75;
      audioRef.current = audio;
    }
    return audioRef.current;
  };

  useEffect(() => {
    const startAuto = () => {
      getAudio()
        .play()
        .then(() => {
          setMusicOn(true);
          window.removeEventListener("pointerdown", startAuto);
          window.removeEventListener("keydown", startAuto);
        })
        .catch(() => {});
    };
    startAuto();
    window.addEventListener("pointerdown", startAuto, { passive: true });
    window.addEventListener("keydown", startAuto);
    return () => {
      window.removeEventListener("pointerdown", startAuto);
      window.removeEventListener("keydown", startAuto);
    };
  }, []);

  const openDoor = () => {
    if (doorStage === "closed") {
      setDoorStage("opening");
      getAudio().play().then(() => setMusicOn(true)).catch(() => {});
    }
  };

  const enterInvitation = () => {
    if (doorStage === "couple" && !exitingIntro) setExitingIntro(true);
  };

  const toggleMusic = async () => {
    const audio = getAudio();
    if (musicOn) {
      audio.pause();
    } else {
      await audio.play();
    }
    setMusicOn(!musicOn);
  };

  const goTo = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main>
      {!entered && (
        <div
          className={`door-intro ${doorStage !== "closed" ? "door-intro--opening" : ""} ${doorStage === "couple" ? "door-intro--revealed" : ""} ${exitingIntro ? "door-intro--exiting" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={doorStage === "couple" ? "Abdoul Salam et Maïmouna" : "Ouverture de l’invitation"}
        >
          <svg width="0" height="0" className="door-clips" aria-hidden="true">
            <defs>
              <clipPath id="doorway-arch-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.493 0.143 C 0.355 0.146 0.220 0.205 0.200 0.305 L 0.200 0.806 L 0.788 0.806 L 0.788 0.305 C 0.768 0.205 0.631 0.146 0.493 0.143 Z" />
              </clipPath>
              <clipPath id="door-frame-cutout" clipPathUnits="objectBoundingBox">
                <path
                  clipRule="evenodd"
                  d="M 0 0 H 1 V 1 H 0 Z M 0.493 0.143 C 0.355 0.146 0.220 0.205 0.200 0.305 L 0.200 0.806 L 0.788 0.806 L 0.788 0.305 C 0.768 0.205 0.631 0.146 0.493 0.143 Z"
                />
              </clipPath>
              <clipPath id="door-leaf-left-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.493 0.143 C 0.355 0.146 0.220 0.205 0.200 0.305 L 0.200 0.806 L 0.493 0.806 Z" />
              </clipPath>
              <clipPath id="door-leaf-right-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.493 0.143 C 0.631 0.146 0.768 0.205 0.788 0.305 L 0.788 0.806 L 0.493 0.806 Z" />
              </clipPath>
            </defs>
          </svg>

          <div className="couple-stage">
            <img
              src="/assets/reveal-bw.jpg"
              alt=""
              className="couple-photo-bg"
              aria-hidden="true"
              decoding="async"
            />
            <img
              src="/assets/reveal-bw.jpg"
              alt="Abdoul Salam et Maïmouna"
              className="couple-photo"
              fetchPriority="high"
              decoding="async"
            />
            <div className="couple-gradient" aria-hidden="true" />
            <div className="couple-smoke couple-smoke--one" aria-hidden="true" />
            <div className="couple-smoke couple-smoke--two" aria-hidden="true" />
            <div className="couple-particles" aria-hidden="true">
              {coupleParticles.map((particle, index) => (
                <span
                  key={index}
                  className="couple-particle"
                  style={{
                    left: particle.left,
                    top: particle.top,
                    width: `${particle.size}px`,
                    height: `${particle.size}px`,
                    animationDelay: particle.delay,
                    animationDuration: particle.duration,
                  }}
                />
              ))}
            </div>

            <div className="couple-caption" aria-hidden={doorStage !== "couple"}>
              <h2>
                Abdoul Salam <i>&</i> Maïmouna
              </h2>
              <p className="couple-quote">
                « Deux cœurs, une histoire, un chemin à parcourir ensemble… »
              </p>
              <button
                type="button"
                className="couple-enter-button"
                onClick={enterInvitation}
                disabled={doorStage !== "couple" || exitingIntro}
                tabIndex={doorStage === "couple" ? 0 : -1}
              >
                Découvrir notre invitation <Icon name="arrow" size={16} />
              </button>
            </div>
          </div>

          {doorStage !== "couple" && (
            <div className="door-camera">
              <div className="door-portal">
                <div className="door-wing door-wing--left" aria-hidden="true" />
                <div className="door-wing door-wing--right" aria-hidden="true" />

                <div className="door-interior" aria-hidden="true">
                  <div className="door-light" />
                  <div className="door-mist door-mist--one" />
                  <div className="door-mist door-mist--two" />
                  <div className="door-particles">
                    {doorParticles.map((particle, index) => (
                      <span
                        key={index}
                        className="door-particle"
                        style={{
                          left: particle.left,
                          top: particle.top,
                          width: `${particle.size}px`,
                          height: `${particle.size}px`,
                          animationDelay: particle.delay,
                          animationDuration: particle.duration,
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="door-frame-arch" aria-hidden="true">
                  <img src="/assets/wedding-door.jpg" alt="" decoding="async" />
                </div>

                <div className="door-leaf door-leaf--left" aria-hidden="true">
                  <img src="/assets/wedding-door.jpg" alt="" decoding="async" />
                </div>

                <div className="door-leaf door-leaf--right" aria-hidden="true">
                  <img src="/assets/wedding-door.jpg" alt="" decoding="async" />
                </div>

                <div className="door-closed-cover" aria-hidden={doorStage !== "closed"}>
                  <img
                    src="/assets/wedding-door.jpg"
                    alt="Grande porte de mariage sculptée ivoire et dorée ornée de fleurs"
                    fetchPriority="high"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          )}

          {doorStage === "closed" && (
            <button
              type="button"
              className="door-trigger"
              onClick={openDoor}
              aria-label="Une belle histoire vous ouvre ses portes… Touchez pour découvrir"
            >
              <div className="door-copy">
                <p className="door-quote">« Une belle histoire vous ouvre ses portes… »</p>
                <span className="door-cta">Touchez pour découvrir</span>
              </div>
            </button>
          )}
        </div>
      )}

      <header className="navbar">
        <button className="brand" translate="no" onClick={() => goTo("accueil")} aria-label="Retour à l’accueil">
          <span>A</span><i>&amp;</i><span>M</span>
        </button>
        <nav className="desktop-nav" aria-label="Navigation principale">
          {navItems.map(([label, id]) => (
            <button key={id} onClick={() => goTo(id)}>{label}</button>
          ))}
        </nav>
        <div className="nav-actions">
          <button className={`music-button ${musicOn ? "is-playing" : ""}`} onClick={toggleMusic} aria-label={musicOn ? "Couper la musique" : "Activer la musique"}>
            <Icon name={musicOn ? "pause" : "music"} size={18} />
          </button>
          <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu">
            <Icon name="menu" size={23} />
          </button>
        </div>
      </header>

      <div className={`mobile-menu ${menuOpen ? "mobile-menu--open" : ""}`} aria-hidden={!menuOpen}>
        <button className="mobile-menu__close" onClick={() => setMenuOpen(false)} aria-label="Fermer le menu"><Icon name="close" /></button>
        <p className="eyebrow">Abdoul Salam & Maïmouna</p>
        <nav>
          {navItems.map(([label, id], index) => (
            <button key={id} onClick={() => goTo(id)}><small>0{index + 1}</small>{label}</button>
          ))}
        </nav>
      </div>

      <div className="section-blur" aria-hidden="true" />
      <div className="ambient-bubbles" aria-hidden="true">
        {[...Array(14)].map((_, i) => (
          <span key={i} className={`ambient-bubble ambient-bubble--${(i % 5) + 1}`} style={{ left: `${(i * 7.3 + 4) % 96}%`, animationDelay: `${-(i * 2.1)}s` }}>♡</span>
        ))}
      </div>

      <section className="hero" id="accueil">
        <div className="hero__image" />
        <div className="hero__ambiance" aria-hidden="true" />
        <div className="hero__shade" />
        <div className="hero__content">
          <p className="eyebrow">Avec la grâce d’Allah</p>
          <h2><span>Abdoul Salam</span><i>&</i><span>Maïmouna</span></h2>
          <p className="hero__invitation">ont la joie de vous convier à célébrer leur union</p>
          <div className="hero__meta">
            <span>Dimanche</span><strong>20.12.26</strong><span>Nouvel Horizon</span>
          </div>
        </div>
      </section>

      <section className="gallery-section section" id="galerie">
        <div className="gallery-coverflow">
          <div className="coverflow-stage">
            {gallery.map((photo, index) => {
              const total = gallery.length;
              let diff = index - activePhoto;
              if (diff > total / 2) diff -= total;
              if (diff < -total / 2) diff += total;
              const isActive = diff === 0;
              const absDiff = Math.abs(diff);

              return (
                <div
                  key={photo.label}
                  className={`coverflow-card ${isActive ? "is-active" : ""}`}
                  style={{
                    transform: `translateX(${diff * 54}%) scale(${1 - absDiff * 0.16}) rotateY(${diff * -16}deg)`,
                    zIndex: 10 - absDiff,
                    opacity: absDiff > 2 ? 0 : 1 - absDiff * 0.18,
                    pointerEvents: absDiff > 2 ? "none" : "auto",
                  }}
                  onClick={() => (isActive ? setLightbox(index) : setActivePhoto(index))}
                  role="button"
                  tabIndex={0}
                  aria-label={isActive ? `Agrandir : ${photo.label}` : `Voir : ${photo.label}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      isActive ? setLightbox(index) : setActivePhoto(index);
                    }
                  }}
                >
                  <img src={photo.src} style={{ objectPosition: photo.position }} alt={photo.label} />
                  {isActive && (
                    <button
                      type="button"
                      className="coverflow-expand"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightbox(index);
                      }}
                      aria-label={`Agrandir : ${photo.label}`}
                    >
                      ⤢ Agrandir
                    </button>
                  )}
                  <div className="coverflow-caption">
                    <h3>{photo.label}</h3>
                    <p>0{index + 1} · Abdoul Salam &amp; Maïmouna</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="coverflow-controls">
            <button
              type="button"
              className="coverflow-nav"
              onClick={() => setActivePhoto((prev) => (prev - 1 + gallery.length) % gallery.length)}
              aria-label="Photo précédente"
            >
              ‹
            </button>
            <div className="coverflow-pill-info">
              <img
                src={gallery[activePhoto].src}
                style={{ objectPosition: gallery[activePhoto].position }}
                alt=""
              />
              <div>
                <strong>{gallery[activePhoto].label}</strong>
                <span>0{activePhoto + 1} / 0{gallery.length}</span>
              </div>
            </div>
            <button
              type="button"
              className="coverflow-nav"
              onClick={() => setActivePhoto((prev) => (prev + 1) % gallery.length)}
              aria-label="Photo suivante"
            >
              ›
            </button>
          </div>

          <div className="coverflow-dots" role="tablist" aria-label="Sélectionner une photo">
            {gallery.map((photo, index) => (
              <button
                key={photo.label}
                type="button"
                className={index === activePhoto ? "is-active" : ""}
                onClick={() => setActivePhoto(index)}
                aria-label={photo.label}
                aria-selected={index === activePhoto}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="date-section section" id="date">
        <div className="date-copy">
          <p className="eyebrow">Réservez cette date</p>
          <h2>Le rendez-vous<br /><em>de nos vies</em></h2>
          <p>Nous serions honorés de vous compter parmi nous pour partager cette journée bénie, pleine de joie, de douceur et de souvenirs.</p>
          <a className="outline-button" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Mariage%20Abdoul%20Salam%20%26%20Ma%C3%AFmouna&dates=20261220T120000Z/20261220T200000Z&location=Nouvel%20Horizon%2C%20Rufisque%2C%20S%C3%A9n%C3%A9gal" target="_blank" rel="noreferrer">
            <Icon name="calendar" size={18} /> Ajouter au calendrier
          </a>
        </div>
        <div className="agenda-card">
          <div className="agenda-badge">AGENDA</div>
          <div className="agenda-header">
            <h3>Décembre 2026</h3>
            <div className="agenda-nav" aria-hidden="true">
              <span>‹</span>
              <span>›</span>
            </div>
          </div>
          <div className="agenda-week">
            <span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span>
          </div>
          <div className="agenda-days">
            <span className="is-muted">30</span>
            {[...Array(31)].map((_, idx) => {
              const day = idx + 1;
              const col = (idx + 1) % 7;
              const isWeekend = col === 5 || col === 6;
              const isWedding = day === 20;
              return (
                <span
                  key={day}
                  className={`${isWedding ? "is-wedding" : ""} ${isWeekend && !isWedding ? "is-weekend" : ""}`}
                >
                  {isWedding && (
                    <svg className="agenda-heart" viewBox="0 0 36 34" aria-hidden="true">
                      <path
                        d="M18 31.2C18 31.2 3.5 22.1 3.5 11.4C3.5 6.8 7.1 3.2 11.6 3.2C14.3 3.2 16.7 4.6 18 6.8C19.3 4.6 21.7 3.2 24.4 3.2C28.9 3.2 32.5 6.8 32.5 11.4C32.5 22.1 18 31.2 18 31.2Z"
                        fill="none"
                        stroke="#c81e2b"
                        strokeWidth="1.9"
                        strokeDasharray="7 3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                  {day}
                </span>
              );
            })}
          </div>
          <div className="agenda-footer">
            <div className="agenda-footer-icon">
              <Icon name="calendar" size={18} />
            </div>
            <div>
              <strong>Calendrier</strong>
              <span>♥ Dimanche 20 décembre 2026</span>
            </div>
          </div>
        </div>
      </section>

      <section className="place-section" id="lieu">
        <div className="place-card">
          <p className="eyebrow">Là où nous vous attendons</p>
          <Icon name="location" size={32} />
          <h2>Nouvel Horizon</h2>
          <p>Sénégal · Dakar · Rufisque</p>
          <a className="light-button" href="https://www.google.com/maps/search/?api=1&query=14.756840,-17.229097" target="_blank" rel="noreferrer">Voir l’itinéraire <Icon name="arrow" size={17} /></a>
        </div>
      </section>

      <section className="story-section section" id="histoire">
        <div className="story-image"><img src="/assets/story-couple.jpg" alt="Abdoul Salam et Maïmouna" /></div>
        <div className="story-copy">
          <p className="eyebrow">Notre histoire</p>
          <h2>Écrite avec<br /><em>le cœur</em></h2>
          <blockquote>
            « Il y a des rencontres qui ressemblent à une <br />évidence. La nôtre s’est transformée doucement <br />en une certitude : celle d’avancer ensemble, <br />avec foi, patience et tendresse.
            <br /><br />
            Ce <strong style={{ color: "#ffffff", fontWeight: 700 }}>20 décembre</strong>, nous choisirons de faire de <br />cette évidence une promesse pour la vie. »
          </blockquote>
        </div>
      </section>

      <section className="signature-section" id="signature">
        <p className="eyebrow">Notre promesse</p>
        <h2>Abdoul Salam <i>&</i> Maïmouna</h2>
        <div className="signature-line" />
        <p className="signature-phrase">Fi Dunya wa Al-Akhirah</p>
        <p className="arabic" lang="ar" dir="rtl">في الدنيا والآخرة</p>
        <small>Dans ce monde et dans l’au-delà</small>
      </section>

      <footer>
        <div className="brand brand--footer"><span>AS</span><i>&</i><span>M</span></div>
        <p>20 décembre 2026 · Rufisque, Sénégal</p>
        <button onClick={() => goTo("accueil")}>Revenir en haut <span>↑</span></button>
      </footer>

      {lightbox !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={gallery[lightbox].label} onClick={() => setLightbox(null)}>
          <button onClick={() => setLightbox(null)} aria-label="Fermer"><Icon name="close" size={28} /></button>
          <img src={gallery[lightbox].src} style={{ objectPosition: gallery[lightbox].position }} alt={gallery[lightbox].label} onClick={(event) => event.stopPropagation()} />
          <p>{gallery[lightbox].label}</p>
        </div>
      )}
    </main>
  );
}
