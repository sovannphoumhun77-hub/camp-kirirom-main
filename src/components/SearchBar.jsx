import Icon from "./Icon";
import ProvinceDropdown from "./ProvinceDropdown";
import GuestDropdown from "./GuestDropdown";
import DatePickerField from "./DatePickerField";
import { dateAfter } from "../data/hotels";

export default function SearchBar({
  destination, setDestination,
  checkin, setCheckin,
  checkout, setCheckout,
  guests, setGuests,
  validDates,
  setMessage,
  setSearched,
  setFilter,
  page, setPage,
}) {
  return (
    <form
      className="search-bar"
      onSubmit={(e) => {
        e.preventDefault();
        if (!validDates) {
          setMessage("Check-out must be after check-in, and dates cannot be in the past.");
          return;
        }
        setSearched(true);
        setFilter("All stays");
        setMessage("");
        if (page !== "Home") setPage("Home");
        document.getElementById("stays")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    >
      <label className="destination-field">
        <Icon name="pin" />
        <span>
          <b>Where to?</b>
          <ProvinceDropdown
            value={destination}
            onChange={(val) => setDestination(val)}
          />
        </span>
      </label>
      <label>
        <Icon name="calendar" />
        <span>
          <b>Check in</b>
          <DatePickerField
            label="Check in"
            value={checkin}
            onChange={(v) => setCheckin(v)}
            minDate={dateAfter(0)}
            placeholder="Add date"
          />
        </span>
      </label>
      <label>
        <Icon name="calendar" />
        <span>
          <b>Check out</b>
          <DatePickerField
            label="Check out"
            value={checkout}
            onChange={(v) => setCheckout(v)}
            minDate={checkin || dateAfter(0)}
            placeholder="Add date"
          />
        </span>
      </label>
      <label className="guest-field">
        <Icon name="people" />
        <span>
          <b>Guests</b>
          <GuestDropdown value={guests} onChange={(n) => setGuests(n)} />
        </span>
      </label>
      <button className="button primary search-button" type="submit">
        <Icon name="search" size={19} />
        <span>Find a stay</span>
      </button>
    </form>
  );
}
