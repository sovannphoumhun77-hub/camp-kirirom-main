import { useEffect, useState } from "react";
import "./Home.css";
import Icon from "../components/Icon";
import Modal from "../components/Modal";
import { listingService } from "../services";
import { useLang } from "../context/LanguageContext";
import {
  KIRIROM_HERO,
  KIRIROM_EXPERIENCES,
  KIRIROM_ATTRACTIONS,
  KIRIROM_REVIEWS,
} from "../data/kirirom";

const REVIEWS_STORAGE_KEY = "camp_guest_reviews_v1";
const COMPLAINTS_STORAGE_KEY = "camp_guest_complaints_v1";
const RATING_LABELS = { 1: "Poor", 2: "Fair", 3: "Good", 4: "Very Good", 5: "Exceptional" };
const RATING_LABELS_KM = { 1: "មិនល្អ", 2: "មធ្យម", 3: "ល្អ", 4: "ល្អណាស់", 5: "អស្ចារ្យ" };
const COMPLAINT_CATEGORIES = [
  { id: "Staff / Employee", km: "បុគ្គលិក" },
  { id: "Room & Cleanliness", km: "បន្ទប់ និងអនាម័យ" },
  { id: "Billing / Cashier", km: "ការគិតលុយ / បេឡា" },
  { id: "Facilities / Noise", km: "សម្ភារៈ / សំឡេងរំខាន" },
  { id: "Other", km: "ផ្សេងៗ" },
];

const SPECIAL_OFFERS = [
  {
    id: "free-breakfast-coffee",
    title: "Free Breakfast & Coffee",
    titleKm: "អាហារពេលព្រឹក និងកាហ្វេឥតគិតថ្លៃ",
    desc: "Included with every stay",
    descKm: "រួមបញ្ចូលសម្រាប់រាល់ការស្នាក់នៅ",
    icon: "coffee",
  },
  {
    id: "free-beer-evening",
    title: "Free Beer by the Campfire",
    titleKm: "ស្រាបៀរឥតគិតថ្លៃក្បែរភ្លើងគប់",
    desc: "2 free beers · 19:00 campfire",
    descKm: "ស្រាបៀរ ២ កែវឥតគិតថ្លៃ · ម៉ោង ១៩:០០",
    icon: "beer",
  },
  {
    id: "weekend-gift",
    title: "Late Check-Out & Spa",
    titleKm: "ចេញយឺត និងស្ប៉ាបញ្ចុះតម្លៃ",
    desc: "2+ nights · 14:00 check-out",
    descKm: "ស្នាក់នៅ ២+ យប់ · ចេញម៉ោង ១៤:០០",
    icon: "gift",
  },
];

function OfferIllustration({ type }) {
  if (type === "coffee") {
    return (
      <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M24 22c0-4 3-6 3-10M36 22c0-4 3-6 3-10M48 22c0-4 3-6 3-10" />
        <path d="M18 32h36v18a16 16 0 0 1-16 16h-4a16 16 0 0 1-16-16V32z" />
        <path d="M54 36h6a7 7 0 0 1 0 14h-6" />
        <path d="M14 66h44" />
      </svg>
    );
  }
  if (type === "beer") {
    return (
      <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M32 12h16v6l5 10v34a4 4 0 0 1-4 4H31a4 4 0 0 1-4-4V28l5-10v-6z" />
        <path d="M32 18h16" />
        <rect x="32" y="34" width="16" height="16" rx="2" />
        <path d="M36 42h8" />
        <circle cx="40" cy="26" r="2.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="16" y="32" width="48" height="34" rx="4" />
      <path d="M12 26h56v8H12z" />
      <path d="M40 26v40" />
      <path d="M40 26c-4-9-16-10-16-3s12 3 16 3z" />
      <path d="M40 26c4-9 16-10 16-3s-12 3-16 3z" />
    </svg>
  );
}

export default function Home({ navigate }) {
  const { L } = useLang();
  const [activeExperience, setActiveExperience] = useState(null);
  const [activeAttraction, setActiveAttraction] = useState(null);
  const [expFilter, setExpFilter] = useState("All");
  const [liveListings, setLiveListings] = useState([]);

  // Reviews & Complaints interactive state
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(REVIEWS_STORAGE_KEY) || "[]");
      return [...saved, ...KIRIROM_REVIEWS];
    } catch {
      return KIRIROM_REVIEWS;
    }
  });
  const [helpfulIds, setHelpfulIds] = useState({});
  const [feedbackTab, setFeedbackTab] = useState("review"); // "review" | "complaint"

  // Review form
  const [revName, setRevName] = useState("");
  const [revOrigin, setRevOrigin] = useState("Resort & Spa Stay");
  const [revRating, setRevRating] = useState(5);
  const [revHover, setRevHover] = useState(0);
  const [revQuote, setRevQuote] = useState("");
  const [revSuccess, setRevSuccess] = useState(false);

  // Complaint form
  const [cmpCategory, setCmpCategory] = useState("Staff / Employee");
  const [cmpStaffName, setCmpStaffName] = useState("");
  const [cmpUrgency, setCmpUrgency] = useState("Normal");
  const [cmpDetails, setCmpDetails] = useState("");
  const [submittedTicket, setSubmittedTicket] = useState(null);

  useEffect(() => {
    listingService
      .getListings()
      .then((data) => setLiveListings(data || []))
      .catch(() => setLiveListings([]));
  }, []);

  const scrollTo = (id) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const toggleHelpful = (id) => {
    setHelpfulIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!revName.trim() || !revQuote.trim()) return;
    const newReview = {
      id: `rev-${Date.now()}`,
      guest: revName.trim(),
      origin: `${revOrigin} · Just now`,
      rating: revRating.toFixed(1),
      quote: revQuote.trim(),
    };
    setReviews((prev) => [newReview, ...prev]);
    try {
      const saved = JSON.parse(localStorage.getItem(REVIEWS_STORAGE_KEY) || "[]");
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify([newReview, ...saved]));
    } catch {
      // ignore storage quota errors
    }
    setRevName("");
    setRevQuote("");
    setRevRating(5);
    setRevSuccess(true);
    setTimeout(() => setRevSuccess(false), 3500);
  };

  const handleComplaintSubmit = (e) => {
    e.preventDefault();
    if (!cmpDetails.trim()) return;
    const ticket = {
      id: `CMP-${Math.floor(1000 + Math.random() * 9000)}`,
      category: cmpCategory,
      staffName: cmpStaffName.trim() || "Not specified",
      urgency: cmpUrgency,
      details: cmpDetails.trim(),
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    try {
      const existing = JSON.parse(localStorage.getItem(COMPLAINTS_STORAGE_KEY) || "[]");
      localStorage.setItem(COMPLAINTS_STORAGE_KEY, JSON.stringify([ticket, ...existing]));
    } catch {
      // ignore storage quota errors
    }
    setSubmittedTicket(ticket);
    setCmpStaffName("");
    setCmpDetails("");
  };

  const filteredExperiences = KIRIROM_EXPERIENCES.filter((exp) => {
    if (expFilter === "All") return true;
    if (expFilter === "Spa") return exp.id === "spa";
    if (expFilter === "Dining") return exp.id === "dinner" || exp.id === "breakfast";
    if (expFilter === "Camping") return exp.id === "camping";
    return true;
  });

  return (
    <>
      {/* ─── Full-Screen Edge-to-Edge Hero ─── */}
      <section className="hero-fullscreen">
        <img
          className="hero-fullscreen-bg"
          src={KIRIROM_HERO.image}
          alt="Kirirom Mountain Resort Cambodia"
        />
        <div className="hero-fullscreen-shade" />
        <div className="hero-fullscreen-content">
          <span className="hero-fullscreen-pill">
            <Icon name="pin" size={13} /> {L("Kirirom Mountain · Cambodia", "ភ្នំគិរីរម្យ · ប្រទេសកម្ពុជា")}
          </span>
          <h1 className={L("", "hero-title-km")}>
            {L("WELCOME TO CAMP KIRIROM HOTEL", "សូមស្វាគមន៍មកកាន់ សណ្ឋាគារ CAMP គិរីរម្យ")}
          </h1>
          <div className="hero-fullscreen-actions">
            <button
              className="hero-cta-primary"
              onClick={() => navigate("Resort")}
            >
              {L("Explore Resorts", "ស្វែងរករីសត")} <Icon name="arrow" size={16} />
            </button>
            <button
              className="hero-cta-ghost"
              onClick={() => scrollTo("kirirom-experiences")}
            >
              {L("Experiences", "បទពិសោធន៍")}
            </button>
          </div>
        </div>
        <button
          className="hero-scroll-hint"
          onClick={() => scrollTo("kirirom-experiences")}
          aria-label="Scroll down"
        >
          ↓
        </button>
      </section>

      {/* ─── Clean Experiences Showcase ─── */}
      <section className="kirirom-section" id="kirirom-experiences">
        <div className="exp-header-center">
          <h2>{L("Spa, Dining & Camping", "ស្ប៉ា អាហារ និងបោះតង់")}</h2>
          <div className="exp-filter-pills" role="tablist" aria-label="Filter experiences">
            {[
              { id: "All", km: "ទាំងអស់" },
              { id: "Spa", km: "ស្ប៉ា" },
              { id: "Dining", km: "អាហារ" },
              { id: "Camping", km: "បោះតង់" },
            ].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={expFilter === tab.id}
                className={expFilter === tab.id ? "active" : ""}
                onClick={() => setExpFilter(tab.id)}
              >
                {L(tab.id, tab.km)}
              </button>
            ))}
          </div>
        </div>

        <div className="experience-grid">
          {filteredExperiences.map((exp, idx) => (
            <article
              key={exp.id}
              className="experience-card experience-card-clean"
              style={{ animationDelay: `${idx * 70}ms` }}
              onClick={() => setActiveExperience(exp)}
            >
              <div className="experience-media">
                <img src={exp.image} alt={exp.title} loading="lazy" />
                <span className="experience-badge">{exp.tag}</span>
              </div>
              <div className="experience-body experience-body-clean">
                <h3>{exp.title}</h3>
                <div className="experience-footer experience-footer-clean">
                  <span className="experience-timing">{exp.timing}</span>
                  <span className="experience-btn">
                    {L("View", "មើល")} <Icon name="arrow" size={14} />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ─── Featured Resorts & Hotels (5 Cards: 3 Top, 2 Bottom) ─── */}
      {liveListings.length > 0 && (
        <section className="kirirom-section" id="stays">
          <div className="exp-header-center">
            <h2>{L("Resorts & Hotels", "រីសត និងសណ្ឋាគារ")}</h2>
          </div>
          <div className="bento-5-grid">
            {[
              ...liveListings.filter((x) => x.listingType === "RESORT").slice(0, 3),
              ...liveListings.filter((x) => x.listingType === "HOTEL").slice(0, 2),
            ]
              .slice(0, 5)
              .map((item, idx) => (
                <article
                  key={item.listingId}
                  className={`bento-5-card ${idx < 3 ? "top-3" : "bottom-2"}`}
                  onClick={() => navigate(item.listingType === "HOTEL" ? "Hotel" : "Resort")}
                >
                  <img
                    src={item.imageUrl || KIRIROM_HERO.image}
                    alt={item.name}
                    loading="lazy"
                  />
                  <div className="bento-5-shade" />
                  <span className="experience-badge">{item.listingType}</span>
                  <div className="bento-5-info">
                    <h3>{item.name}</h3>
                    <div className="bento-5-meta">
                      <strong>
                        ${Number(item.pricePerNight || 0).toFixed(0)} {L("/ night", "/ យប់")}
                      </strong>
                      <span>{L("Explore →", "មើល →")}</span>
                    </div>
                  </div>
                </article>
              ))}
          </div>
          <div className="bento-5-actions">
            <button className="button secondary" onClick={() => navigate("Resort")}>
              {L("All Resorts", "រីសតទាំងអស់")} <Icon name="arrow" size={15} />
            </button>
            <button className="button primary" onClick={() => navigate("Hotel")}>
              {L("All Hotels", "សណ្ឋាគារទាំងអស់")} <Icon name="arrow" size={15} />
            </button>
          </div>
        </section>
      )}

      {/* ─── Special Offers (3-Column Clean Perks) ─── */}
      <section className="special-offers-band" id="special-offers">
        <div className="special-offers-inner">
          <div className="exp-header-center">
            <h2>{L("Special Offers", "ការផ្តល់ជូនពិសេស")}</h2>
          </div>

          <div className="special-offers-grid">
            {SPECIAL_OFFERS.map((offer) => (
              <article
                key={offer.id}
                className="special-offer-card"
                onClick={() => navigate("Deal")}
              >
                <div className="special-offer-illus">
                  <OfferIllustration type={offer.icon} />
                </div>
                <h3>{L(offer.title, offer.titleKm)}</h3>
                <p>{L(offer.desc, offer.descKm)}</p>
                <span className="special-offer-link">
                  {L("Claim Offer", "ទទួលយក")} <Icon name="arrow" size={14} />
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Places to Visit Around Kirirom ─── */}
      <section className="kirirom-section" id="kirirom-places">
        <div className="exp-header-center">
          <h2>{L("Places to Visit", "កន្លែងកម្សាន្ត")}</h2>
        </div>

        <div className="places-marquee">
          <div className="places-marquee-track">
            {[...KIRIROM_ATTRACTIONS, ...KIRIROM_ATTRACTIONS].map((place, i) => (
              <article
                key={`${place.id}-${i}`}
                className="attraction-card attraction-card-clean places-marquee-card"
                onClick={() => setActiveAttraction(place)}
              >
                <div className="attraction-media">
                  <img src={place.image} alt={place.name} loading="lazy" />
                  <span className="attraction-category">{place.distance}</span>
                </div>
                <div className="attraction-body">
                  <h3>{place.name}</h3>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Guest Reviews (3-Card Row) + Interactive Guest Care ─── */}
      <section className="kirirom-section" id="guest-reviews">
        <div className="exp-header-center">
          <h2>{L("Guest Reviews", "មតិភ្ញៀវស្នាក់នៅ")}</h2>
        </div>

        <div className="reviews-3-grid">
          {reviews.slice(0, 3).map((rev) => {
            const liked = !!helpfulIds[rev.id];
            return (
              <article key={rev.id} className="review-card-modern">
                <div className="review-card-top">
                  <span className="review-star-pill">★ {rev.rating}</span>
                  <button
                    type="button"
                    className={`review-helpful-btn ${liked ? "liked" : ""}`}
                    onClick={() => toggleHelpful(rev.id)}
                  >
                    {liked ? L("♥ Helpful (1)", "♥ មានប្រយោជន៍ (1)") : L("♡ Helpful", "♡ មានប្រយោជន៍")}
                  </button>
                </div>
                <p className="review-quote">“{L(rev.quote, rev.quoteKm)}”</p>
                <div className="review-author-row">
                  <div className="review-avatar">
                    {rev.avatar ? (
                      <img src={rev.avatar} alt={rev.guest} loading="lazy" />
                    ) : (
                      rev.guest.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div>
                    <strong>{L(rev.guest, rev.guestKm)}</strong>
                    <span>{L(rev.origin, rev.originKm)}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* ─── Interactive Guest Voice: Review or Staff/Service Complaint ─── */}
        <div className="guest-care-panel">
          <div className="guest-care-head">
            <div>
              <h3>{L("Guest Voice", "សំឡេងភ្ញៀវ")}</h3>
            </div>
            <div className="guest-care-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={feedbackTab === "review"}
                className={feedbackTab === "review" ? "active" : ""}
                onClick={() => {
                  setFeedbackTab("review");
                  setSubmittedTicket(null);
                }}
              >
                {L("★ Leave a Review", "★ ផ្តល់មតិកែលម្អ")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={feedbackTab === "complaint"}
                className={feedbackTab === "complaint" ? "active complaint-tab" : ""}
                onClick={() => setFeedbackTab("complaint")}
              >
                {L("! Report Issue / Staff Complaint", "! រាយការណ៍បញ្ហា / បុគ្គលិក")}
              </button>
            </div>
          </div>

          {feedbackTab === "review" ? (
            <form className="guest-care-form" onSubmit={handleReviewSubmit}>
              <div className="guest-care-row">
                <label>
                  {L("Your Name", "ឈ្មោះរបស់អ្នក")}
                  <input
                    type="text"
                    placeholder={L("e.g. Sokha Dara", "ឧ. សុខា តារា")}
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    required
                  />
                </label>
                <label>
                  {L("Stay / Experience", "ប្រភេទការស្នាក់នៅ")}
                  <select value={revOrigin} onChange={(e) => setRevOrigin(e.target.value)}>
                    <option value="Resort & Spa Stay">{L("Resort & Spa Stay", "រីសត និងស្ប៉ា")}</option>
                    <option value="Hotel Suite">{L("Hotel Suite", "បន្ទប់សណ្ឋាគារ")}</option>
                    <option value="Pine Camping">{L("Pine Camping", "បោះតង់ព្រៃស្រល់")}</option>
                    <option value="Dining & Campfire">{L("Dining & Campfire", "អាហារ និងភ្លើងគប់")}</option>
                  </select>
                </label>
                <div className="star-picker-wrap">
                  <span>{L("Rating", "ការវាយតម្លៃ")}</span>
                  <div className="star-picker">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className={(revHover || revRating) >= star ? "filled" : ""}
                        onMouseEnter={() => setRevHover(star)}
                        onMouseLeave={() => setRevHover(0)}
                        onClick={() => setRevRating(star)}
                        aria-label={`Rate ${star} stars`}
                      >
                        ★
                      </button>
                    ))}
                    <em className="star-label">
                      {L(
                        RATING_LABELS[revHover || revRating],
                        RATING_LABELS_KM[revHover || revRating]
                      )}
                    </em>
                  </div>
                </div>
              </div>
              <label>
                {L("Your Review", "មតិយោបល់របស់អ្នក")}
                <textarea
                  rows={3}
                  placeholder={L(
                    "Tell future guests what you loved about your stay...",
                    "សូមចែករំលែកបទពិសោធន៍របស់អ្នក..."
                  )}
                  value={revQuote}
                  onChange={(e) => setRevQuote(e.target.value)}
                  required
                />
              </label>
              <div className="guest-care-actions">
                <button type="submit" className="button primary">
                  {L("Publish Review", "បង្ហោះមតិ")} <Icon name="arrow" size={15} />
                </button>
                {revSuccess && (
                  <span className="guest-care-success">
                    {L("✓ Thank you! Your review is now live above.", "✓ សូមអរគុណ! មតិរបស់អ្នកត្រូវបានបង្ហោះហើយ។")}
                  </span>
                )}
              </div>
            </form>
          ) : submittedTicket ? (
            <div className="complaint-ticket-box">
              <div className="complaint-ticket-badge">
                {L("✓ Complaint Received", "✓ បានទទួលរបាយការណ៍")} · #{submittedTicket.id}
              </div>
              <h4>{L("Sent Directly to Hotel Management", "បានផ្ញើផ្ទាល់ទៅកាន់អ្នកគ្រប់គ្រង")}</h4>
              <p>
                {L(
                  "We take every concern seriously. A duty manager will review this report shortly.",
                  "អ្នកគ្រប់គ្រងនឹងពិនិត្យ និងដោះស្រាយបញ្ហានេះជូនអ្នកក្នុងពេលឆាប់ៗ។"
                )}
              </p>
              <div className="complaint-ticket-meta">
                <span>{L("Category:", "ប្រភេទ:")} {submittedTicket.category}</span>
                <span>{L("Staff / Desk:", "បុគ្គលិក / ផ្នែក:")} {submittedTicket.staffName}</span>
                <span>{L("Time:", "ម៉ោង:")} {submittedTicket.createdAt}</span>
              </div>
              <button
                type="button"
                className="button secondary"
                onClick={() => setSubmittedTicket(null)}
              >
                {L("Submit Another Report", "ផ្ញើរបាយការណ៍ផ្សេងទៀត")}
              </button>
            </div>
          ) : (
            <form className="guest-care-form" onSubmit={handleComplaintSubmit}>
              <div className="complaint-cat-wrap">
                <span>{L("What is your complaint about?", "តើអ្នកចង់រាយការណ៍អំពីអ្វី?")}</span>
                <div className="complaint-cat-pills">
                  {COMPLAINT_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className={cmpCategory === cat.id ? "active" : ""}
                      onClick={() => setCmpCategory(cat.id)}
                    >
                      {L(cat.id, cat.km)}
                    </button>
                  ))}
                </div>
              </div>

              <label>
                {cmpCategory === "Staff / Employee"
                  ? L("Employee Name or Desk", "ឈ្មោះបុគ្គលិក ឬផ្នែក")
                  : L("Location / Area (Optional)", "ទីតាំង / ផ្នែក (ស្រេចចិត្ត)")}
                <input
                  type="text"
                  placeholder={
                    cmpCategory === "Staff / Employee"
                      ? L("e.g. Front Desk, Cashier, Housekeeping...", "ឧ. ផ្នែកទទួលភ្ញៀវ គិតលុយ ឬអនាម័យ...")
                      : L("e.g. Spa, Restaurant, Pine Area...", "ឧ. ស្ប៉ា ភោជនីយដ្ឋាន...")
                  }
                  value={cmpStaffName}
                  onChange={(e) => setCmpStaffName(e.target.value)}
                />
              </label>

              <div className="complaint-urgency-row">
                <span>{L("Urgency:", "ភាពបន្ទាន់:")}</span>
                {[
                  { val: "Normal", km: "ធម្មតា" },
                  { val: "Urgent — Need Manager Now", km: "បន្ទាន់ — ត្រូវការអ្នកគ្រប់គ្រងភ្លាម" },
                ].map((lvl) => (
                  <button
                    key={lvl.val}
                    type="button"
                    className={`urgency-pill ${cmpUrgency === lvl.val ? "active" : ""} ${
                      lvl.val.startsWith("Urgent") ? "urgent" : ""
                    }`}
                    onClick={() => setCmpUrgency(lvl.val)}
                  >
                    {L(lvl.val, lvl.km)}
                  </button>
                ))}
              </div>

              <label>
                {L("Describe what happened", "រៀបរាប់ពីបញ្ហា")}
                <textarea
                  rows={3}
                  placeholder={L(
                    "Please share details so our manager can resolve this quickly...",
                    "សូមសរសេរលម្អិត ដើម្បីឱ្យអ្នកគ្រប់គ្រងដោះស្រាយបានឆាប់រហ័ស..."
                  )}
                  value={cmpDetails}
                  onChange={(e) => setCmpDetails(e.target.value)}
                  required
                />
              </label>

              <div className="guest-care-actions">
                <button type="submit" className="button primary complaint-submit-btn">
                  {L("Send Private Report to Manager", "ផ្ញើរបាយការណ៍ទៅអ្នកគ្រប់គ្រង")} <Icon name="arrow" size={15} />
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* ─── Experience Detail Modal ─── */}
      {activeExperience && (
        <Modal
          title={activeExperience.title}
          onClose={() => setActiveExperience(null)}
        >
          <div className="kirirom-modal">
            <img src={activeExperience.image} alt={activeExperience.title} />
            <div className="kirirom-modal-meta">
              <span>{activeExperience.timing}</span>
            </div>
            <div className="experience-tags">
              {activeExperience.highlights.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>
            <button
              className="button primary"
              onClick={() => {
                setActiveExperience(null);
                navigate("Resort");
              }}
            >
              Explore Resorts <Icon name="arrow" size={16} />
            </button>
          </div>
        </Modal>
      )}

      {/* ─── Attraction Detail Modal ─── */}
      {activeAttraction && (
        <Modal
          title={activeAttraction.name}
          onClose={() => setActiveAttraction(null)}
        >
          <div className="kirirom-modal">
            <img src={activeAttraction.image} alt={activeAttraction.name} />
            <div className="kirirom-modal-meta">
              <span><Icon name="pin" size={14} /> {activeAttraction.distance}</span>
              <span><Icon name="sun" size={14} /> {activeAttraction.bestTime}</span>
            </div>
            <button
              className="button primary"
              onClick={() => {
                setActiveAttraction(null);
                navigate("Resort");
              }}
            >
              Explore Resorts <Icon name="arrow" size={16} />
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
