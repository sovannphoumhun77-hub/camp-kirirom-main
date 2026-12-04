import { useState } from "react";
import "./Nearby.css";
import Icon from "../components/Icon";
import { KIRIROM_ATTRACTIONS } from "../data/kirirom";
import { useLang } from "../context/LanguageContext";

const MAP_SPOTS = [
  {
    id: "kirirom-park",
    label: "Kirirom National Park",
    query: "Kirirom+National+Park,Cambodia",
    note: "700m Pine Forest Plateau",
  },
  {
    id: "chambok",
    label: "Chambok Waterfall",
    query: "Chambok+Waterfall,Kampong+Speu,Cambodia",
    note: "15 min drive",
  },
  {
    id: "vkirirom",
    label: "vKirirom Pine Resort",
    query: "vKirirom+Pine+Resort,Cambodia",
    note: "Pine Resort & Camping",
  },
  {
    id: "romhaey",
    label: "Romhaey Kirirom",
    query: "Romhaey+Kirirom+Resort,Cambodia",
    note: "Mountain Ridge Villas",
  },
  {
    id: "buddhist",
    label: "Buddhist Culture Center",
    query: "Cambodia+Buddhist+Culture+Center+Kirirom",
    note: "12 min drive",
  },
];

const EXTRA_PLACES = [
  {
    id: "pine-trail",
    name: "Kirirom Pine Forest Trail",
    distance: "5 min walk",
    bestTime: "Sunrise · 06:00",
    category: "Pine Trail",
    query: "Kirirom+National+Park,Cambodia",
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-hero.webp",
  },
  {
    id: "dat-chivit",
    name: "Phnom Dat Chivit Cliff",
    distance: "20 min drive",
    bestTime: "Sunset · 17:00",
    category: "Cliff View",
    query: "Phnom+Dat+Chivit+Kirirom,Cambodia",
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-camping.jpg",
  },
  {
    id: "campfire-valley",
    name: "Highland Campfire Valley",
    distance: "8 min drive",
    bestTime: "Evening · 18:30",
    category: "Stargazing",
    query: "Kirirom+Mountain,Cambodia",
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-dinner.avif",
  },
];

export default function Nearby({ coords, locate, locating }) {
  const { L } = useLang();
  const [activeSpot, setActiveSpot] = useState(MAP_SPOTS[0]);

  const allPlaces = [
    ...KIRIROM_ATTRACTIONS.map((p) => ({
      ...p,
      query: `${encodeURIComponent(p.name)},Kirirom,Cambodia`,
    })),
    ...EXTRA_PLACES,
  ];

  const embedUrl = `https://maps.google.com/maps?q=${activeSpot.query}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${activeSpot.query}`;

  return (
    <div className="nearby-page">
      {/* ─── Clean Kirirom Map Header ─── */}
      <section className="nearby-hero-card">
        <div className="nearby-hero-text">
          <h1>{L("Kirirom Map", "ផែនទីភ្នំគិរីរម្យ")}</h1>
          <div className="nearby-hero-actions">
            <button className="button primary" onClick={locate} disabled={locating}>
              <Icon name="pin" size={16} />
              {locating
                ? L("Locating…", "កំពុងស្វែងរក…")
                : coords
                  ? L("Location Active", "ទីតាំងកំពុងដំណើរការ")
                  : L("My Location", "ទីតាំងរបស់ខ្ញុំ")}
            </button>
            <a
              className="button secondary"
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
            >
              {L("Open in Google Maps", "បើកក្នុង Google Maps")} <Icon name="arrow" size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* ─── Interactive Google Map Container ─── */}
      <section className="nearby-map-section">
        <div className="nearby-pin-bar" role="tablist" aria-label="Map locations">
          {MAP_SPOTS.map((spot) => (
            <button
              key={spot.id}
              type="button"
              className={activeSpot.id === spot.id ? "active" : ""}
              onClick={() => setActiveSpot(spot)}
            >
              <Icon name="pin" size={14} />
              <span>{spot.label}</span>
            </button>
          ))}
        </div>

        <div className="nearby-map-frame">
          <iframe
            title={`Google Map - ${activeSpot.label}`}
            src={embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <div className="nearby-map-overlay-bar">
            <div>
              <strong>{activeSpot.label}</strong>
              <span>{activeSpot.note}</span>
            </div>
            <a
              className="button primary"
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
            >
              {L("Directions", "បង្ហាញផ្លូវ")} <Icon name="arrow" size={14} />
            </a>
          </div>
        </div>
      </section>

      {/* ─── Places to Visit Around Kirirom ─── */}
      <section className="nearby-places-section">
        <div className="nearby-places-head">
          <h2>{L("Places to Visit", "កន្លែងកម្សាន្ត")}</h2>
        </div>

        <div className="nearby-places-grid">
          {allPlaces.map((place) => (
            <article key={place.id} className="nearby-place-card">
              <div className="nearby-place-media">
                <img src={place.image} alt={place.name} loading="lazy" />
                <span className="nearby-place-badge">{place.distance}</span>
              </div>
              <div className="nearby-place-body">
                <span className="nearby-place-cat">{place.category}</span>
                <h3>{place.name}</h3>
                <div className="nearby-place-footer">
                  <button
                    type="button"
                    className="nearby-map-btn"
                    onClick={() => {
                      setActiveSpot({
                        id: place.id,
                        label: place.name,
                        query: place.query,
                        note: `${place.distance} · ${place.bestTime || "Open daily"}`,
                      });
                      window.scrollTo({ top: 140, behavior: "smooth" });
                    }}
                  >
                    <Icon name="pin" size={13} /> {L("Show on Map", "បង្ហាញលើផែនទី")}
                  </button>
                  <a
                    className="nearby-dir-link"
                    href={`https://www.google.com/maps/search/?api=1&query=${place.query}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {L("Directions →", "ផ្លូវទៅ →")}
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
