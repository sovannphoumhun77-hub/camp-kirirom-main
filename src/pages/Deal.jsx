import { useEffect, useState } from "react";
import "./Deal.css";
import Icon from "../components/Icon";
import { listingService } from "../services";
import { KIRIROM_HERO } from "../data/kirirom";
import { useLang } from "../context/LanguageContext";

const KIRIROM_PACKAGES = [
  {
    id: "pkg-spa",
    badge: "SAVE 25%",
    title: "Pine & Spa Retreat",
    price: "$68",
    unit: "/ night",
    includes: ["1-Night Bungalow", "Forest Herbal Spa (60m)", "Sunrise Breakfast"],
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-spa.jpg",
  },
  {
    id: "pkg-camp",
    badge: "POPULAR",
    title: "Campfire & Stargazing",
    price: "$49",
    unit: "/ night",
    includes: ["Luxury Pine Tent", "Campfire BBQ Dinner", "Highland Breakfast"],
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-camping.jpg",
  },
  {
    id: "pkg-dine",
    badge: "SAVE 20%",
    title: "2-Night Mountain Escape",
    price: "$118",
    unit: "/ 2 nights",
    includes: ["2-Night Resort Stay", "Dinner & Breakfast", "Late Checkout"],
    image: "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/kirirom-breakfast.jpg",
  },
];

export default function Deal() {
  const { L } = useLang();
  const [liveListings, setLiveListings] = useState([]);

  useEffect(() => {
    listingService
      .getListings()
      .then((data) => setLiveListings(data || []))
      .catch(() => setLiveListings([]));
  }, []);

  return (
    <div className="deal-page">
      <section className="deal-hero-clean">
        <div>
          <span className="deal-hero-pill">{L("KIRIROM PACKAGES", "កញ្ចប់ប្រូម៉ូសិនគិរីរម្យ")}</span>
          <h1>{L("Stay, Spa & Camp for Less.", "ស្នាក់នៅ ស្ប៉ា និងបោះតង់ តម្លៃពិសេស។")}</h1>
          <p>{L(
            "Curated mountain bundles combining bungalows, forest spa, campfire dinner, and sunrise breakfast.",
            "កញ្ចប់សម្រាកលំហែលើភ្នំ រួមមានបន្ទប់ស្នាក់នៅ ស្ប៉ាព្រៃឈើ អាហារពេលល្ងាច និងអាហារពេលព្រឹក។"
          )}</p>
        </div>
        <div className="deal-seal-clean">
          <span>{L("UP TO", "រហូតដល់")}</span>
          <strong>30%</strong>
          <span>{L("OFF", "បញ្ចុះតម្លៃ")}</span>
        </div>
      </section>

      <section className="deal-packages-grid">
        {KIRIROM_PACKAGES.map((pkg) => (
          <article key={pkg.id} className="deal-pkg-card">
            <div className="deal-pkg-media">
              <img src={pkg.image} alt={pkg.title} loading="lazy" />
              <span className="deal-pkg-badge">{pkg.badge}</span>
            </div>
            <div className="deal-pkg-body">
              <div className="deal-pkg-top">
                <h3>{pkg.title}</h3>
                <div className="deal-pkg-price">
                  <strong>{pkg.price}</strong>
                  <span>{pkg.unit}</span>
                </div>
              </div>
              <ul className="deal-pkg-list">
                {pkg.includes.map((inc) => (
                  <li key={inc}>
                    <Icon name="check" size={14} /> {inc}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      {liveListings.length > 0 && (
        <section className="deal-live-section">
          <div className="deal-live-head">
            <h2>{L("Featured Resorts & Hotels", "រីសត និងសណ្ឋាគារណែនាំ")}</h2>
          </div>
          <div className="deal-packages-grid">
            {liveListings.map((item) => (
              <article key={item.listingId} className="deal-pkg-card">
                <div className="deal-pkg-media">
                  <img
                    src={item.imageUrl || KIRIROM_HERO.image}
                    alt={item.name}
                    loading="lazy"
                  />
                  <span className="deal-pkg-badge">{item.listingType}</span>
                </div>
                <div className="deal-pkg-body">
                  <div className="deal-pkg-top">
                    <h3>{item.name}</h3>
                    <div className="deal-pkg-price">
                      <strong>${Number(item.pricePerNight || 0).toFixed(0)}</strong>
                      <span>/ night</span>
                    </div>
                  </div>
                  <p className="deal-live-loc">
                    <Icon name="pin" size={13} /> {item.location}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
