import { useEffect, useState } from "react";
import "./ListingsPage.css";
import Icon from "../components/Icon";
import Modal from "../components/Modal";
import { listingService } from "../services";
import { KIRIROM_HERO } from "../data/kirirom";
import { useLang } from "../context/LanguageContext";

function getPhotos(item) {
  const list = [];
  if (item.galleryUrls) {
    item.galleryUrls
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((url) => {
        if (!list.includes(url)) list.push(url);
      });
  }
  if (item.imageUrl && !list.includes(item.imageUrl)) {
    list.unshift(item.imageUrl);
  }
  return list.length > 0 ? list : [KIRIROM_HERO.image];
}

function ListingCard({ item, onOpen, L }) {
  const photos = getPhotos(item);
  const [idx, setIdx] = useState(0);

  const prev = (e) => {
    e.stopPropagation();
    setIdx((i) => (i - 1 + photos.length) % photos.length);
  };
  const next = (e) => {
    e.stopPropagation();
    setIdx((i) => (i + 1) % photos.length);
  };

  return (
    <article className="listing-showcase-card" onClick={() => onOpen(item)}>
      <div className="listing-gallery-stage">
        <img src={photos[idx]} alt={item.name} loading="lazy" />
        <span className="listing-type-pill">
          {item.roomCode ? `ID: ${item.roomCode} · ` : ""}{item.listingType}
        </span>
        <span className={`listing-avail-pill ${(item.availabilityStatus || "AVAILABLE") === "AVAILABLE" ? "avail" : "booked"}`}>
          {item.availabilityStatus || "AVAILABLE"}
        </span>
        {photos.length > 1 && (
          <>
            <button
              type="button"
              className="listing-nav prev"
              onClick={prev}
              aria-label="Previous photo"
            >
              ‹
            </button>
            <button
              type="button"
              className="listing-nav next"
              onClick={next}
              aria-label="Next photo"
            >
              ›
            </button>
            <span className="listing-count-pill">
              {idx + 1} / {photos.length}
            </span>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="listing-thumb-strip" onClick={(e) => e.stopPropagation()}>
          {photos.map((url, i) => (
            <button
              key={url + i}
              type="button"
              className={`listing-thumb ${i === idx ? "active" : ""}`}
              onClick={() => setIdx(i)}
            >
              <img src={url} alt={`${item.name} ${i + 1}`} />
            </button>
          ))}
        </div>
      )}

      <div className="listing-showcase-body">
        <div className="listing-showcase-top">
          <h3>{item.name}</h3>
          <div className="listing-price-tag">
            <strong>${Number(item.pricePerNight || 0).toFixed(0)}</strong>
            <span>{L("/ night", "/ យប់")}</span>
          </div>
        </div>

        <div className="listing-showcase-footer">
          <span className="listing-photo-meta">
            {item.roomCode ? `${L("Room", "បន្ទប់")} ${item.roomCode}` : item.listingType}
          </span>
          <span className="experience-btn">
            {L("View & Book", "មើល និងកក់")} <Icon name="arrow" size={14} />
          </span>
        </div>
      </div>
    </article>
  );
}

export default function ListingsPage({ type, onBookPrompt }) {
  const { L } = useLang();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [modalPhotoIdx, setModalPhotoIdx] = useState(0);

  useEffect(() => {
    setLoading(true);
    listingService
      .getListings(type)
      .then((data) => setItems(data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [type]);

  const isResort = type === "RESORT";
  const selectedPhotos = selected ? getPhotos(selected) : [];

  return (
    <div className="listings-page">
      <header className="listings-header-clean">
        <span className="eyebrow">
          {isResort ? L("KIRIROM RESORTS", "រីសតភ្នំគិរីរម្យ") : L("HOTELS & STAYS", "សណ្ឋាគារ និងការស្នាក់នៅ")}
        </span>
        <h1>{isResort ? L("Our Resorts", "រីសតរបស់យើង") : L("Our Hotels", "សណ្ឋាគាររបស់យើង")}</h1>
      </header>

      {loading ? (
        <div className="listings-empty-clean">
          <p>{L("Loading…", "កំពុងផ្ទុក…")}</p>
        </div>
      ) : items.length === 0 ? (
        <div className="listings-empty-clean">
          <Icon name={isResort ? "spark" : "bed"} size={30} />
          <h3>{isResort ? L("No resorts added yet", "មិនទាន់មានរីសតនៅឡើយទេ") : L("No hotels added yet", "មិនទាន់មានសណ្ឋាគារនៅឡើយទេ")}</h3>
          <p>{L("Staff & Admin can add photos, descriptions, and prices from the Dashboard.", "បុគ្គលិក និងអ្នកគ្រប់គ្រងអាចបន្ថែមរូបភាព និងតម្លៃពីផ្ទាំងគ្រប់គ្រង។")}</p>
        </div>
      ) : (
        <div className="listings-showcase-grid">
          {items.map((item) => (
            <ListingCard
              key={item.listingId}
              item={item}
              L={L}
              onOpen={(it) => {
                setSelected(it);
                setModalPhotoIdx(0);
              }}
            />
          ))}
        </div>
      )}

      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <div className="kirirom-modal">
            <div className="listing-modal-viewer">
              <img src={selectedPhotos[modalPhotoIdx]} alt={selected.name} />
              {selectedPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    className="listing-nav prev"
                    onClick={() =>
                      setModalPhotoIdx((i) => (i - 1 + selectedPhotos.length) % selectedPhotos.length)
                    }
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="listing-nav next"
                    onClick={() =>
                      setModalPhotoIdx((i) => (i + 1) % selectedPhotos.length)
                    }
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            {selectedPhotos.length > 1 && (
              <div className="listing-thumb-strip modal-thumbs">
                {selectedPhotos.map((url, i) => (
                  <button
                    key={url + i}
                    type="button"
                    className={`listing-thumb ${i === modalPhotoIdx ? "active" : ""}`}
                    onClick={() => setModalPhotoIdx(i)}
                  >
                    <img src={url} alt={`${selected.name} ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}

            <div className="kirirom-modal-meta">
              <span><Icon name="pin" size={14} /> {selected.location}</span>
              <strong>${Number(selected.pricePerNight || 0).toFixed(2)} {L("/ night", "/ យប់")}</strong>
            </div>

            <p>{selected.description || L("Peaceful stay surrounded by nature.", "ការស្នាក់នៅដ៏ស្ងប់ស្ងាត់កណ្តាលធម្មជាតិ។")}</p>

            {selected.amenities && (
              <div className="experience-tags">
                {selected.amenities
                  .split(",")
                  .map((a) => a.trim())
                  .filter(Boolean)
                  .map((a) => (
                    <span key={a}>{a}</span>
                  ))}
              </div>
            )}

            <button
              className="button primary"
              onClick={() => {
                const target = selected;
                setSelected(null);
                if (onBookPrompt) onBookPrompt(target);
              }}
            >
              {L("Book Now", "កក់ឥឡូវនេះ")} <Icon name="arrow" size={16} />
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
