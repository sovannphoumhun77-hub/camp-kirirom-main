import "./Booking.css";
import Icon from "../components/Icon";
import HotelCard from "../components/HotelCard";
import BookingList from "../components/BookingList";
import { hotels } from "../data/hotels";

export default function Booking({ bookings, navigate, openHotel, saved, setSaved }) {
  const toggleSave = (id) =>
    setSaved((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  return (
    <>
      <section className="page-intro compact-intro">
        <span className="eyebrow">GOOD TIMES, COMING UP</span>
        <h1>Your next chapter.</h1>
        <p>Your stays, dates, and all the little details in one place.</p>
      </section>

      <div className="notice">
        <Icon name="compass" size={19} />
        This is a demo. Reservations are kept only during this visit. No payment or real hotel booking is made.
      </div>

      {bookings.length ? (
        <BookingList bookings={bookings} />
      ) : (
        <div className="empty-state booking-empty">
          <div className="empty-icon">
            <Icon name="bed" size={37} />
          </div>
          <h2>A good stay is waiting for you.</h2>
          <p>You haven't planned a stay yet. Let's find somewhere you'll love.</p>
          <button className="button primary" onClick={() => navigate("Home")}>
            Find your next stay <Icon name="arrow" size={17} />
          </button>
        </div>
      )}

      <div className="section-heading">
        <div>
          <h2>A little inspiration for your next trip.</h2>
          <p>Comfortable rooms, thoughtful amenities, and space to unwind.</p>
        </div>
      </div>

      <div className="hotel-grid">
        {hotels.map((h) => (
          <HotelCard
            key={h.id}
            hotel={h}
            onOpen={openHotel}
            saved={saved}
            onToggleSave={toggleSave}
            showDistance={false}
          />
        ))}
      </div>
    </>
  );
}
