import Icon from "./Icon";

export default function HotelCard({ hotel, onOpen, saved, onToggleSave, showDistance, distanceKm }) {
  return (
    <article className="hotel-card">
      <div className="hotel-image" onClick={() => onOpen(hotel)}>
        <img src={hotel.image} alt={`${hotel.name} resort and rooms`} loading="lazy" />
        <span className={`hotel-badge ${hotel.badge === "CAMP exclusive" ? "exclusive" : ""}`}>
          {hotel.badge === "Guest favorite" && <Icon name="spark" size={12} />}
          {hotel.badge}
        </span>
        <button
          className={`favorite ${saved.includes(hotel.id) ? "is-saved" : ""}`}
          aria-label={`${saved.includes(hotel.id) ? "Unsave" : "Save"} ${hotel.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(hotel.id);
          }}
        >
          <Icon name="heart" size={17} />
        </button>
      </div>
      <div className="hotel-info">
        <div className="hotel-title">
          <button onClick={() => onOpen(hotel)}>{hotel.name}</button>
          <span className="rating">
            <Icon name="star" size={12} />
            {hotel.rating}
          </span>
        </div>
        <p className="hotel-location">
          <Icon name="pin" size={13} />
          {hotel.area}
        </p>
        <div className="amenities">
          <span>
            <Icon name="wifi" size={13} /> Free Wi-Fi
          </span>
          {hotel.amenities.includes("pool") && (
            <span><Icon name="pool" size={13} /> Pool</span>
          )}
          {hotel.amenities.includes("breakfast") && (
            <span><Icon name="coffee" size={13} /> Breakfast</span>
          )}
          <span className="reviews">({hotel.reviews} reviews)</span>
        </div>
        {showDistance && distanceKm != null && (
          <p className="distance">{distanceKm.toFixed(1)} km from your location</p>
        )}
        <div className="hotel-price">
          <div>
            <s>${hotel.oldPrice}</s> <strong>${hotel.price}</strong>
            <span> / night</span>
          </div>
          <button onClick={() => onOpen(hotel)} aria-label={`View ${hotel.name}`}>
            <Icon name="arrow" size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
