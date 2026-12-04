import { useEffect, useState } from "react";
import "./App.css";

import Icon from "./components/Icon";
import Modal from "./components/Modal";
import AuthExperience from "./components/AuthExperience";
import WelcomeSplash from "./components/WelcomeSplash";
import Home from "./pages/Home";
import ListingsPage from "./pages/ListingsPage";
import Nearby from "./pages/Nearby";
import Deal from "./pages/Deal";
import Booking from "./pages/Booking";
import Profile from "./pages/Profile";
import StaffDesk from "./pages/StaffDesk";
import AdminPanel from "./pages/AdminPanel";

import { hotels, dateAfter, displayDate } from "./data/hotels";
import { authService, reservationService, roomService } from "./services";
import { getAllowedNavItems, hasPermission, PERMISSIONS } from "./utils/acl";
import { useLang } from "./context/LanguageContext";

const NAV_KM = {
  Home: "ទំព័រដើម",
  Resort: "រីសត",
  Hotel: "សណ្ឋាគារ",
  Nearby: "កន្លែងកម្សាន្ត",
  Deal: "ប្រូម៉ូសិន",
  Booking: "ការកក់",
  Staff: "Staff",
  Admin: "Admin",
};

function mapReservationToBooking(res, fallbackHotel) {
  const matchedHotel =
    hotels.find((h) => h.name === res.roomTypeName) || fallbackHotel || hotels[0];
  return {
    id: `HMS-${res.reservationId}`,
    hotel: {
      ...matchedHotel,
      name: `${matchedHotel.name} (Room ${res.roomNumber})`,
    },
    checkin: res.checkInDate,
    checkout: res.checkOutDate,
    guests: 2,
    room: res.roomTypeName,
    total: Number(res.totalAmount),
    status: res.status,
    created: res.createdAt ? res.createdAt.slice(0, 10) : dateAfter(0),
  };
}

export default function App() {
  const { lang, setLang, L } = useLang();
  const [page, setPage] = useState("Home");
  const [filter, setFilter] = useState("All stays");
  const [saved, setSaved] = useState([]);
  const [destination, setDestination] = useState("Siem Reap");
  const [checkin, setCheckin] = useState(dateAfter(7));
  const [checkout, setCheckout] = useState(dateAfter(9));
  const [guests, setGuests] = useState(2);
  const [searched, setSearched] = useState(false);
  const [selected, setSelected] = useState(null);
  const [step, setStep] = useState("room");
  const [room, setRoom] = useState("Deluxe double");
  const [bookings, setBookings] = useState([]);
  const [backendRooms, setBackendRooms] = useState([]);
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("camp_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [demoProfiles, setDemoProfiles] = useState([]);
  const [auth, setAuth] = useState(null);
  const [authError, setAuthError] = useState("");
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    roomService
      .getRooms()
      .then((data) => setBackendRooms(data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user || !localStorage.getItem("camp_token")) {
      setBookings([]);
      return;
    }
    reservationService
      .getReservations()
      .then((list) => setBookings((list || []).map((r) => mapReservationToBooking(r))))
      .catch(() => {});
  }, [user]);
  const [message, setMessage] = useState("");
  const [coords, setCoords] = useState(null);
  const [locationStatus, setLocationStatus] = useState("");
  const [locating, setLocating] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [lastBooking, setLastBooking] = useState(null);

  const nights = Math.max(
    1,
    Math.round(
      (new Date(checkout).getTime() - new Date(checkin).getTime()) / 86400000,
    ),
  );
  const roomExtra = room === "Family suite" ? 30 : 0;
  const validDates = checkout > checkin && checkin >= dateAfter(0);

  const navigate = (next) => {
    setPage(next);
    setShowSaved(false);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openHotel = (hotel) => {
    setSelected(hotel);
    setStep("room");
    setRoom(guests > 2 ? "Family suite" : "Deluxe double");
    setMessage("");
  };

  const distance = (hotel) => {
    if (!coords) return 0;
    const rad = (v) => (v * Math.PI) / 180;
    const a =
      Math.sin(rad(hotel.lat - coords.lat) / 2) ** 2 +
      Math.cos(rad(coords.lat)) *
        Math.cos(rad(hotel.lat)) *
        Math.sin(rad(hotel.lng - coords.lng) / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setLocationStatus(
        "Location is unavailable in this browser. You can still explore our Siem Reap stays.",
      );
      return;
    }
    setLocating(true);
    setLocationStatus("");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setCoords({ lat: p.coords.latitude, lng: p.coords.longitude });
        setLocating(false);
        setLocationStatus(
          "Location found. Sample stays are sorted by distance from you.",
        );
      },
      () => {
        setLocating(false);
        setLocationStatus(
          "We couldn't access your location. Allow location access in your browser, or explore Siem Reap below.",
        );
      },
      { timeout: 10000 },
    );
  };

  const visibleHotels = hotels
    .filter(
      (h) =>
        (!showSaved || saved.includes(h.id)) &&
        (filter === "All stays" ||
          (filter === "With a pool" && h.amenities.includes("pool")) ||
          (filter === "Breakfast included" &&
            h.amenities.includes("breakfast")) ||
          (filter === "Under $50" && h.price < 50) ||
          (filter === "Top rated" && Number(h.rating) >= 4.9)),
    )
    .filter(
      (h) =>
        !searched ||
        !destination ||
        h.province.toLowerCase() === destination.trim().toLowerCase(),
    )
    .sort((a, b) =>
      page === "Nearby" && coords ? distance(a) - distance(b) : 0,
    );

  const submitBooking = async (event) => {
    event.preventDefault();
    if (!selected || !validDates) {
      setMessage("Please choose a valid check-in and check-out date.");
      return;
    }
    if (!user || !localStorage.getItem("camp_token")) {
      setMessage("Please log in or create an account to confirm your booking.");
      setAuth("login");
      return;
    }
    let roomsList = backendRooms;
    if (!roomsList.length) {
      try {
        roomsList = (await roomService.getRooms()) || [];
        setBackendRooms(roomsList);
      } catch {
        roomsList = [];
      }
    }
    const availableRoom =
      roomsList.find((r) => selected.roomCode && r.roomNumber === selected.roomCode) ||
      roomsList.find((r) => r.status === "AVAILABLE") ||
      roomsList[0];
    if (!availableRoom) {
      setMessage("No available rooms found in the backend right now.");
      return;
    }
    try {
      const created = await reservationService.createReservation({
        roomId: availableRoom.roomId,
        checkInDate: checkin,
        checkOutDate: checkout,
      });
      const booking = mapReservationToBooking(created, selected);
      setBookings([booking, ...bookings]);
      setLastBooking(booking);
      setStep("success");
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("camp_token");
    localStorage.removeItem("camp_user");
    setUser(null);
    setEditing(false);
    setPage("Home");
    setMessage("You've logged out.");
  };

  if (user?.role === "ADMIN") {
    return <AdminPanel user={user} onLogout={handleLogout} />;
  }

  if (user?.role === "RECEPTIONIST") {
    return <StaffDesk user={user} onLogout={handleLogout} />;
  }

  const handleBookListing = (item) => {
    if (!user || !localStorage.getItem("camp_token")) {
      setMessage("Please log in or create an account to book a room.");
      navigate("Profile");
      return;
    }
    openHotel({
      id: item?.listingId || 1,
      roomCode: item?.roomCode || "",
      name: item?.name || "Kirirom Room",
      area: item?.location || "Kirirom Mountain",
      price: Number(item?.pricePerNight || 65),
      image: item?.imageUrl || "/images/hero-background.jpg",
      rating: "4.9",
      reviews: 24,
      amenities: [],
    });
  };

  return (
    <div className="app">
      <WelcomeSplash />
      {/* ── Header ──────────────────────────────────────────── */}
      <header className="site-header">
        <div className="header-inner">
          <button
            className="brand"
            onClick={() => navigate("Home")}
            aria-label="CAMP home"
          >
            <img
              className="brand-logo"
              src="/images/camp-logo1.webp"
              alt="CAMP"
            />
          </button>
          <nav aria-label="Main navigation">
            {getAllowedNavItems(user).map((item) => (
              <button
                key={item.id}
                className={page === item.id ? "active" : ""}
                onClick={() => navigate(item.id)}
              >
                <Icon name={item.icon} size={17} />
                {lang === "km" && page !== "Admin" && page !== "Staff"
                  ? NAV_KM[item.id] || item.id
                  : item.id}
                {item.id === "Booking" && bookings.length > 0 && (
                  <span className="nav-count">{bookings.length}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="header-right">
            {page !== "Admin" && page !== "Staff" && (
              <div className="lang-switch" role="group" aria-label="Language switcher">
                <button
                  type="button"
                  className={lang === "en" ? "active" : ""}
                  onClick={() => setLang("en")}
                >
                  EN
                </button>
                <button
                  type="button"
                  className={lang === "km" ? "active" : ""}
                  onClick={() => setLang("km")}
                >
                  ខ្មែរ
                </button>
              </div>
            )}
            <button
              className="header-account-pill"
              aria-label="Open profile"
              onClick={() => navigate("Profile")}
            >
              <Icon name="user" size={16} />
              <span>{user ? user.name : L("Sign In", "ចូលគណនី")}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Main pages ──────────────────────────────────────── */}
      <main className="main-container">
        {page === "Home" && (
          <Home
            filter={filter}
            setFilter={setFilter}
            saved={saved}
            setSaved={setSaved}
            destination={destination}
            setDestination={setDestination}
            checkin={checkin}
            setCheckin={setCheckin}
            checkout={checkout}
            setCheckout={setCheckout}
            guests={guests}
            setGuests={setGuests}
            searched={searched}
            setSearched={setSearched}
            showSaved={showSaved}
            setShowSaved={setShowSaved}
            message={message}
            setMessage={setMessage}
            visibleHotels={visibleHotels}
            openHotel={openHotel}
            navigate={navigate}
            page={page}
            setPage={setPage}
            validDates={validDates}
          />
        )}

        {page === "Resort" && (
          <ListingsPage type="RESORT" onBookPrompt={handleBookListing} />
        )}

        {page === "Hotel" && (
          <ListingsPage type="HOTEL" onBookPrompt={handleBookListing} />
        )}

        {page === "Nearby" && (
          <Nearby
            coords={coords}
            locate={locate}
            locating={locating}
            locationStatus={locationStatus}
            distance={distance}
            openHotel={openHotel}
            saved={saved}
            setSaved={setSaved}
          />
        )}

        {page === "Deal" && (
          <Deal openHotel={openHotel} saved={saved} setSaved={setSaved} />
        )}

        {page === "Booking" && (
          <Booking
            bookings={bookings}
            navigate={navigate}
            openHotel={openHotel}
            saved={saved}
            setSaved={setSaved}
          />
        )}

        {page === "Staff" && hasPermission(user, PERMISSIONS.STAFF_DESK) && <StaffDesk />}

        {page === "Admin" && hasPermission(user, PERMISSIONS.ADMIN_DASHBOARD) && <AdminPanel />}

        {page === "Profile" && (
          <Profile
            user={user}
            setUser={setUser}
            bookings={bookings}
            navigate={navigate}
            editing={editing}
            setEditing={setEditing}
            message={message}
            setMessage={setMessage}
            demoProfiles={demoProfiles}
            setDemoProfiles={setDemoProfiles}
            setAuth={setAuth}
          />
        )}
      </main>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="footer">
        <div>
          <button className="brand" onClick={() => navigate("Home")}>
            CAMP<span className="brand-dot">.</span>
          </button>
          <span>{L("Find a place. Make a memory.", "ស្វែងរកទីកន្លែងស្នាក់នៅដ៏កក់ក្តៅ។")}</span>
        </div>
        <p>© {new Date().getFullYear()} CAMP. {L("A little escape, made simple.", "ការសម្រាកលំហែដ៏ងាយស្រួល។")}</p>
        <span className="footer-demo">
          <span /> {L("Made for exploring · Kirirom", "សម្រាប់ការធ្វើដំណើរ · គិរីរម្យ")}
        </span>
      </footer>

      {/* ── Hotel detail / booking modal ────────────────────── */}
      {selected && (
        <Modal
          onClose={() => setSelected(null)}
          title={
            step === "success"
              ? "A little adventure, planned."
              : step === "review"
                ? "Make it your next memory."
                : selected.name
          }
        >
          {step === "success" && lastBooking ? (
            <div className="booking-success">
              <span className="success-icon">
                <Icon name="check" size={36} />
              </span>
              <span className="eyebrow">
                YOU'RE ALL SET — DEMO CONFIRMATION
              </span>
              <h2>Your escape is on the calendar.</h2>
              <p>
                {selected.name} · {lastBooking.id}
              </p>
              <div className="confirmation-details">
                <span>
                  Check in
                  <strong>{displayDate(lastBooking.checkin)} · 2:00 PM</strong>
                </span>
                <span>
                  Check out
                  <strong>
                    {displayDate(lastBooking.checkout)} · 12:00 PM
                  </strong>
                </span>
                <span>
                  Room
                  <strong>
                    {lastBooking.room} · {lastBooking.guests} guests
                  </strong>
                </span>
                <span>
                  Total<strong>${lastBooking.total}</strong>
                </span>
              </div>
              <p className="demo-note">
                This is a sample reservation. No payment was collected and no
                hotel has been booked.
              </p>
              <button
                className="button primary full-width"
                onClick={() => {
                  setSelected(null);
                  navigate("Booking");
                }}
              >
                View my bookings <Icon name="arrow" size={17} />
              </button>
            </div>
          ) : step === "room" ? (
            <>
              <img
                className="detail-image"
                src={selected.image}
                alt={selected.name}
              />
              <div className="detail-top">
                <span>
                  <Icon name="pin" size={15} />
                  {selected.area}
                </span>
                <span className="rating">
                  <Icon name="star" size={14} />
                  {selected.rating} ({selected.reviews} reviews)
                </span>
              </div>
              <p className="detail-description">
                A welcoming little retreat after a day of exploring{" "}
                {selected.province}. Relax in a thoughtfully furnished room with
                air conditioning, a private bathroom, complimentary Wi-Fi, and
                all the essentials for a comfortable stay.
              </p>
              <h3>Find your kind of room</h3>
              <div className="room-options">
                {["Deluxe double", "Family suite"].map((r, i) => (
                  <button
                    className={`room-option ${room === r ? "chosen" : ""}`}
                    onClick={() => {
                      setRoom(r);
                      if (r === "Deluxe double") setGuests(Math.min(guests, 2));
                    }}
                    key={r}
                  >
                    <span className="radio-dot" />
                    <div>
                      <strong>{r}</strong>
                      <span>
                        <Icon name="bed" size={14} />
                        {i ? "2 queen beds" : "1 king bed"}
                        <Icon name="people" size={14} />
                        Up to {i ? 4 : 2} guests
                      </span>
                      <small>
                        {i ? "48" : "28"} m² · Air conditioning · Private
                        bathroom
                      </small>
                    </div>
                    <b>
                      ${selected.price + (i ? 30 : 0)}
                      <small>/night</small>
                    </b>
                  </button>
                ))}
              </div>
              <div className="detail-perks">
                <span>
                  <Icon name="wifi" size={17} />
                  Free Wi-Fi
                </span>
                {selected.amenities.includes("pool") && (
                  <span>
                    <Icon name="pool" size={17} />
                    Swimming pool
                  </span>
                )}
                <span>
                  <Icon name="coffee" size={17} />
                  {selected.amenities.includes("breakfast")
                    ? "Breakfast included"
                    : "Café on site"}
                </span>
              </div>
              <button
                className="button primary full-width"
                onClick={() => setStep("review")}
              >
                Choose this room <Icon name="arrow" size={17} />
              </button>
              <p className="demo-note">
                Sample rooms and availability. No payment required.
              </p>
            </>
          ) : (
            <form className="review-form" onSubmit={submitBooking}>
              <div className="review-hotel">
                <img src={selected.image} alt={selected.name} />
                <div>
                  <h3>{selected.name}</h3>
                  <p>{selected.area}</p>
                  <span>
                    {room} ·{" "}
                    {room === "Family suite" ? "2 queen beds" : "1 king bed"}
                  </span>
                </div>
              </div>
              <div className="form-grid">
                <label>
                  Check in
                  <input
                    type="date"
                    value={checkin}
                    min={dateAfter(0)}
                    onChange={(e) => setCheckin(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Check out
                  <input
                    type="date"
                    value={checkout}
                    min={checkin}
                    onChange={(e) => setCheckout(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Guests
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                  >
                    {Array.from(
                      { length: room === "Family suite" ? 4 : 2 },
                      (_, i) => (
                        <option key={i} value={i + 1}>
                          {i + 1} {i ? "guests" : "guest"}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <label>
                  Room type
                  <select
                    value={room}
                    onChange={(e) => {
                      setRoom(e.target.value);
                      if (e.target.value === "Deluxe double")
                        setGuests(Math.min(guests, 2));
                    }}
                  >
                    <option>Deluxe double</option>
                    <option>Family suite</option>
                  </select>
                </label>
                <label>
                  Guest full name
                  <input
                    name="name"
                    placeholder="Your full name"
                    autoComplete="name"
                    defaultValue={user?.name}
                    required
                  />
                </label>
                <label>
                  Email address
                  <input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    defaultValue={user?.email}
                    required
                  />
                </label>
              </div>
              <div className="price-summary">
                <span>
                  ${selected.price + roomExtra} × {validDates ? nights : "—"}{" "}
                  nights
                  <b>
                    ${validDates ? (selected.price + roomExtra) * nights : "—"}
                  </b>
                </span>
                <span>
                  Booking fee<b className="free">On us</b>
                </span>
                <div>
                  <strong>Total · USD</strong>
                  <strong>
                    ${validDates ? (selected.price + roomExtra) * nights : "—"}
                  </strong>
                </div>
              </div>
              {message && (
                <p className="form-message" role="alert">
                  {message}
                </p>
              )}
              <button
                className="button primary full-width"
                disabled={
                  !validDates || guests > (room === "Family suite" ? 4 : 2)
                }
              >
                Confirm Booking <Icon name="arrow" size={17} />
              </button>
              <button
                className="text-link back-link"
                type="button"
                onClick={() => setStep("room")}
              >
                Back to room details
              </button>
            </form>
          )}
        </Modal>
      )}

      {/* ── Auth modal ──────────────────────────────────────── */}
      {auth && (
        <Modal
          title={
            auth === "signup"
              ? L("Create your CAMP account", "បង្កើតគណនី CAMP របស់អ្នក")
              : L("Welcome back to CAMP", "សូមស្វាគមន៍មកកាន់ CAMP វិញ")
          }
          onClose={() => setAuth(null)}
        >
          <AuthExperience
            initialMode={auth}
            compact
            onSuccess={(res, phone, mode, fullName) => {
              const profile = {
                name: fullName || res.fullName || res.username,
                email: res.email,
                role: res.role,
                avatarUrl: res.avatarUrl,
                phone: phone || res.phone || "",
              };
              localStorage.setItem("camp_token", res.token);
              localStorage.setItem("camp_user", JSON.stringify(profile));
              setUser(profile);
              setAuth(null);
              setMessage(
                mode === "signup"
                  ? "Your account has been verified and created."
                  : "You are now logged in.",
              );
              navigate("Profile");
            }}
          />
        </Modal>
      )}
    </div>
  );
}
