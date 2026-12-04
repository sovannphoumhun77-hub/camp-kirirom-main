import Icon from "./Icon";
import { displayDate } from "../data/hotels";

export default function BookingList({ bookings }) {
  return (
    <div className="booking-list">
      {bookings.map((b) => (
        <article className="booking-card" key={b.id}>
          <img src={b.hotel.image} alt={b.hotel.name} />
          <div className="booking-card-content">
            <div className="booking-card-top">
              <span className="booking-status">
                <Icon name="check" size={12} />
                Demo confirmed
              </span>
              <small>{b.id}</small>
            </div>
            <h3>{b.hotel.name}</h3>
            <p>
              <Icon name="pin" size={13} />
              {b.hotel.area}
            </p>
            <div className="booking-dates">
              <span>
                Check in<strong>{displayDate(b.checkin)}</strong>
                <small>2:00 PM</small>
              </span>
              <Icon name="arrow" size={17} />
              <span>
                Check out<strong>{displayDate(b.checkout)}</strong>
                <small>12:00 PM</small>
              </span>
            </div>
            <div className="booking-card-bottom">
              <span>
                {b.room} · {b.guests} guests
                <br />
                <small>Booked {b.created}</small>
              </span>
              <strong>
                ${b.total}
                <small> total</small>
              </strong>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
