import { useEffect, useState } from "react";
import "./StaffDesk.css";
import DashboardShell from "../components/DashboardShell";
import ListingsManager from "../components/ListingsManager";
import Modal from "../components/Modal";
import { listingService, mediaService, reservationService, roomService } from "../services";
import { dateAfter } from "../data/hotels";

const QR_ABA_URL = "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/qr-aba.jpg";
const QR_ACLEDA_URL = "https://pub-748bcd7a725041598cd8ca7b46e49856.r2.dev/images/qr-acleda.jpg";
const KHR_RATE = 4100;

export default function StaffDesk({ user, onLogout }) {
  const [tab, setTab] = useState("sell");
  const [rooms, setRooms] = useState([]);
  const [listings, setListings] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [editingRoom, setEditingRoom] = useState(null);
  const [newRoom, setNewRoom] = useState({ roomNumber: "", roomTypeId: "1", floorNumber: "1" });
  const [posSearch, setPosSearch] = useState("");
  const [posFilter, setPosFilter] = useState("ALL");
  const [receipt, setReceipt] = useState(null);
  const [zoomQr, setZoomQr] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [walkIn, setWalkIn] = useState({
    fullName: "",
    email: "",
    phone: "",
    idNumber: "",
    roomId: "",
    checkInDate: dateAfter(0),
    checkOutDate: dateAfter(1),
    paymentMethod: "CASH",
    cashAmount: "",
    bankChannel: "ONLINE",
  });

  const loadData = async () => {
    setError("");
    try {
      const [r, rt, res, lst] = await Promise.all([
        roomService.getRooms(),
        roomService.getRoomTypes(),
        reservationService.getReservations(),
        listingService.getListings().catch(() => []),
      ]);
      const roomList = r || [];
      setRooms(roomList);
      setRoomTypes(rt || []);
      setReservations(res || []);
      setListings(lst || []);
      if (!walkIn.roomId && roomList.length > 0) {
        const firstAvailable = roomList.find((rm) => rm.status === "AVAILABLE") || roomList[0];
        setWalkIn((prev) => ({ ...prev, roomId: String(firstAvailable.roomId) }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Merge exact listing price/name with backend room
  const enrichedRooms = rooms.map((rm) => {
    const match = listings.find((l) => l.roomCode === rm.roomNumber);
    return {
      ...rm,
      displayName: match?.name || rm.typeName,
      nightlyPrice: Number(match?.pricePerNight ?? rm.baseRate ?? 0),
    };
  });

  const filteredPosRooms = enrichedRooms.filter((rm) => {
    if (posFilter === "AVAILABLE" && rm.status !== "AVAILABLE") return false;
    if (posFilter === "HOTEL" && !String(rm.roomNumber).startsWith("HT-")) return false;
    if (posFilter === "RESORT" && !String(rm.roomNumber).startsWith("RS-")) return false;
    const q = posSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      String(rm.roomNumber).toLowerCase().includes(q) ||
      String(rm.displayName).toLowerCase().includes(q)
    );
  });

  const selectedRoom = enrichedRooms.find((r) => String(r.roomId) === String(walkIn.roomId));
  const nights = Math.max(
    1,
    Math.round(
      (new Date(walkIn.checkOutDate).getTime() - new Date(walkIn.checkInDate).getTime()) / 86400000
    ) || 1
  );
  const estimatedTotal = selectedRoom ? Number(selectedRoom.nightlyPrice || 0) * nights : 0;
  const mixCash = Math.min(estimatedTotal, Math.max(0, Number(walkIn.cashAmount || 0)));
  const mixBank = Math.max(0, Number((estimatedTotal - mixCash).toFixed(2)));

  const handleWalkInSale = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setReceipt(null);
    setSubmitting(true);
    try {
      const payload = {
        ...walkIn,
        roomId: Number(walkIn.roomId),
        cashAmount: walkIn.paymentMethod === "MIX" ? mixCash : null,
        bankAmount: walkIn.paymentMethod === "MIX" ? mixBank : null,
        bankChannel: walkIn.paymentMethod === "MIX" ? walkIn.bankChannel : null,
      };
      const created = await reservationService.createWalkInReservation(payload);
      setReceipt({
        ...created,
        guestPhone: walkIn.phone,
        paymentMethod: walkIn.paymentMethod,
        cashPaid: walkIn.paymentMethod === "MIX" ? mixCash : walkIn.paymentMethod === "CASH" ? Number(created.totalAmount) : 0,
        bankPaid: walkIn.paymentMethod === "MIX" ? mixBank : walkIn.paymentMethod !== "CASH" ? Number(created.totalAmount) : 0,
        bankLabel:
          walkIn.paymentMethod === "ONLINE" || (walkIn.paymentMethod === "MIX" && walkIn.bankChannel === "ONLINE")
            ? "ABA KHQR"
            : "ACLEDA",
        cashier: user?.name || "Cashier",
      });
      setMessage(`Sale complete! Room ${created.roomNumber} booked for ${created.guestName}.`);
      setWalkIn((prev) => ({
        ...prev,
        fullName: "",
        email: "",
        phone: "",
        idNumber: "",
        cashAmount: "",
      }));
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (roomId, status) => {
    try {
      await roomService.updateRoomStatus(roomId, status);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePhotoUpload = async (roomId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMessage("");
    setError("");
    try {
      await mediaService.uploadRoomPhoto(roomId, file);
      setMessage(`Room #${roomId} photo updated!`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const saveRoomEdit = async (e) => {
    e.preventDefault();
    try {
      await roomService.updateRoom(editingRoom.roomId, {
        roomTypeId: Number(editingRoom.roomTypeId),
        roomNumber: editingRoom.roomNumber,
        floorNumber: Number(editingRoom.floorNumber),
      });
      setEditingRoom(null);
      setMessage("Room updated!");
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      await roomService.createRoom({
        roomTypeId: Number(newRoom.roomTypeId || roomTypes[0]?.roomTypeId || 1),
        roomNumber: newRoom.roomNumber.trim(),
        floorNumber: Number(newRoom.floorNumber || 1),
      });
      setNewRoom({ roomNumber: "", roomTypeId: String(roomTypes[0]?.roomTypeId || 1), floorNumber: "1" });
      setMessage("Room created!");
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResStatus = async (resId, status) => {
    try {
      await reservationService.updateStatus(resId, status);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const navSections = [
    {
      label: "Cashier Center (ACL)",
      items: [
        { id: "sell", label: "POS Room Sale", icon: "tag" },
        { id: "rooms", label: "Room Board", icon: "bed", badge: rooms.length },
        { id: "bookings", label: "Guest Bookings", icon: "calendar", badge: reservations.length },
        { id: "listings", label: "Resorts & Hotels", icon: "spark" },
      ],
    },
  ];

  const titles = {
    sell: "Cashier POS · Room Sales & Receipts",
    rooms: "Room Status & Housekeeping",
    bookings: "Guest Check-In & Check-Out",
    listings: "Manage Resorts & Hotels",
  };

  const activeQrUrl =
    walkIn.paymentMethod === "ONLINE" || (walkIn.paymentMethod === "MIX" && walkIn.bankChannel === "ONLINE")
      ? QR_ABA_URL
      : walkIn.paymentMethod === "BANK_TRANSFER" || (walkIn.paymentMethod === "MIX" && walkIn.bankChannel === "BANK_TRANSFER")
        ? QR_ACLEDA_URL
        : null;

  return (
    <DashboardShell
      brandTitle="CAMP Cashier"
      brandSubtitle="Staff POS (ACL)"
      headerTitle={titles[tab] || "Cashier Center"}
      navSections={navSections}
      activeTab={tab}
      onSelectTab={setTab}
      user={user}
      onLogout={onLogout}
      headerAction={
        <button className="button primary" onClick={loadData}>
          Refresh
        </button>
      }
    >
      {message && <div className="success-message">{message}</div>}
      {error && <div className="form-message">{error}</div>}

      {tab === "sell" && (
        <div className="pos-shell">
          {/* Left: Vattanak-style Room Grid */}
          <div className="pos-catalog">
            <div className="pos-toolbar">
              <input
                className="pos-search"
                placeholder="Search room ID or name (e.g. HT-101, Villa)..."
                value={posSearch}
                onChange={(e) => setPosSearch(e.target.value)}
              />
              <div className="pos-filters">
                {[
                  { id: "ALL", label: "All" },
                  { id: "AVAILABLE", label: "Available" },
                  { id: "HOTEL", label: "Hotel (HT)" },
                  { id: "RESORT", label: "Resort (RS)" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={posFilter === f.id ? "active" : ""}
                    onClick={() => setPosFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pos-room-grid">
              {filteredPosRooms.map((rm) => {
                const isSelected = String(rm.roomId) === String(walkIn.roomId);
                return (
                  <div
                    key={rm.roomId}
                    className={`pos-room-card ${isSelected ? "selected" : ""}`}
                    onClick={() => setWalkIn((prev) => ({ ...prev, roomId: String(rm.roomId) }))}
                  >
                    <div className="pos-room-media">
                      <img src={rm.imageUrl || "/images/hero-background.jpg"} alt={rm.roomNumber} loading="lazy" />
                      <span className="pos-room-id">{rm.roomNumber}</span>
                      <span className={`pos-room-status ${rm.status === "AVAILABLE" ? "avail" : "busy"}`}>
                        {rm.status}
                      </span>
                    </div>
                    <div className="pos-room-body">
                      <strong>{rm.displayName}</strong>
                      <div className="pos-room-bottom">
                        <span className="pos-room-price">${rm.nightlyPrice.toFixed(0)}/night</span>
                        <span className="pos-add-pill">{isSelected ? "Selected ✓" : "+ Select"}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Sticky Checkout & Payment QR */}
          <form className="pos-cart" onSubmit={handleWalkInSale}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: 16 }}>Cashier Checkout</h3>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: "#109464" }}>
                {selectedRoom ? `Room ${selectedRoom.roomNumber}` : "Select Room"}
              </span>
            </div>

            {selectedRoom && (
              <div className="pos-selected-box">
                <img src={selectedRoom.imageUrl || "/images/hero-background.jpg"} alt={selectedRoom.roomNumber} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <strong style={{ display: "block", fontSize: 13.5 }}>{selectedRoom.displayName}</strong>
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>
                    {selectedRoom.roomNumber} · ${selectedRoom.nightlyPrice.toFixed(2)}/night
                  </span>
                </div>
              </div>
            )}

            <div className="pos-form-grid">
              <input
                className="pos-input"
                required
                placeholder="Guest Full Name"
                value={walkIn.fullName}
                onChange={(e) => setWalkIn({ ...walkIn, fullName: e.target.value })}
              />
              <input
                className="pos-input"
                required
                type="tel"
                placeholder="Guest Phone"
                value={walkIn.phone}
                onChange={(e) => setWalkIn({ ...walkIn, phone: e.target.value })}
              />
              <input
                className="pos-input"
                required
                type="email"
                placeholder="Guest Email"
                value={walkIn.email}
                onChange={(e) => setWalkIn({ ...walkIn, email: e.target.value })}
              />
              <input
                className="pos-input"
                placeholder="ID / Passport (Opt.)"
                value={walkIn.idNumber}
                onChange={(e) => setWalkIn({ ...walkIn, idNumber: e.target.value })}
              />
            </div>

            <div className="pos-form-grid">
              <label style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)" }}>
                Check-In
                <input
                  className="pos-input"
                  type="date"
                  required
                  value={walkIn.checkInDate}
                  onChange={(e) => setWalkIn({ ...walkIn, checkInDate: e.target.value })}
                />
              </label>
              <label style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)" }}>
                Check-Out
                <input
                  className="pos-input"
                  type="date"
                  required
                  value={walkIn.checkOutDate}
                  onChange={(e) => setWalkIn({ ...walkIn, checkOutDate: e.target.value })}
                />
              </label>
            </div>

            <div>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Payment Method</div>
              <div className="pos-pay-methods">
                {[
                  { id: "CASH", label: "Cash" },
                  { id: "ONLINE", label: "ABA" },
                  { id: "BANK_TRANSFER", label: "ACLEDA" },
                  { id: "MIX", label: "Mix" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={walkIn.paymentMethod === m.id ? "active" : ""}
                    onClick={() => setWalkIn({ ...walkIn, paymentMethod: m.id })}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {walkIn.paymentMethod === "MIX" && (
              <div className="pos-mix-box">
                <div style={{ fontSize: 12, fontWeight: 700, color: "#122a1f" }}>
                  Split Payment (Cash + Bank QR)
                </div>
                <div className="pos-form-grid">
                  <label style={{ fontSize: 11, fontWeight: 700 }}>
                    Cash ($)
                    <input
                      className="pos-input"
                      type="number"
                      step="0.01"
                      min="0"
                      max={estimatedTotal}
                      placeholder="e.g. 50"
                      value={walkIn.cashAmount}
                      onChange={(e) => setWalkIn({ ...walkIn, cashAmount: e.target.value })}
                      required
                    />
                  </label>
                  <label style={{ fontSize: 11, fontWeight: 700 }}>
                    Bank QR ($)
                    <select
                      className="pos-input"
                      value={walkIn.bankChannel}
                      onChange={(e) => setWalkIn({ ...walkIn, bankChannel: e.target.value })}
                    >
                      <option value="ONLINE">ABA (${mixBank.toFixed(2)})</option>
                      <option value="BANK_TRANSFER">ACLEDA (${mixBank.toFixed(2)})</option>
                    </select>
                  </label>
                </div>
              </div>
            )}

            {activeQrUrl && (
              <div
                className="pos-qr-box"
                onClick={() => setZoomQr(true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setZoomQr(true)}
                title="Click to enlarge QR code"
              >
                <strong style={{ fontSize: 12.5, color: "#122a1f" }}>
                  Scan {walkIn.paymentMethod === "ONLINE" || walkIn.bankChannel === "ONLINE" ? "ABA KHQR" : "ACLEDA QR"} ·{" "}
                  ${(walkIn.paymentMethod === "MIX" ? mixBank : estimatedTotal).toFixed(2)}
                </strong>
                <img src={activeQrUrl} alt="Payment QR Code" />
                <span style={{ fontSize: 11, color: "#109464", fontWeight: 700 }}>
                  Click QR to enlarge for scanning
                </span>
              </div>
            )}

            <div className="pos-totals">
              <div className="pos-total-row">
                <span>{nights} night{nights > 1 ? "s" : ""} × ${selectedRoom?.nightlyPrice.toFixed(2) || "0.00"}</span>
                <span>${estimatedTotal.toFixed(2)}</span>
              </div>
              <div className="pos-total-grand">
                <span>Total (USD)</span>
                <span style={{ color: "#109464" }}>${estimatedTotal.toFixed(2)}</span>
              </div>
              <div className="pos-total-row">
                <span>KHR (~4,100៛)</span>
                <strong>{Math.round(estimatedTotal * KHR_RATE).toLocaleString()} ៛</strong>
              </div>
            </div>

            <button
              type="submit"
              className="button primary full-width"
              disabled={submitting || !selectedRoom}
            >
              {submitting ? "Processing…" : "Confirm Sale & Print Receipt"}
            </button>
          </form>
        </div>
      )}

      {tab === "rooms" && (
        <>
          <form
            onSubmit={handleCreateRoom}
            className="dash-panel"
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}
          >
            <input
              required
              placeholder="Room Number (e.g. HT-121)"
              value={newRoom.roomNumber}
              onChange={(e) => setNewRoom({ ...newRoom, roomNumber: e.target.value })}
              style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "9px 12px" }}
            />
            <select
              value={newRoom.roomTypeId}
              onChange={(e) => setNewRoom({ ...newRoom, roomTypeId: e.target.value })}
              style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "9px 12px" }}
            >
              {roomTypes.map((rt) => (
                <option key={rt.roomTypeId} value={rt.roomTypeId}>
                  {rt.typeName} (${rt.baseRate}/night)
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              required
              placeholder="Floor"
              value={newRoom.floorNumber}
              onChange={(e) => setNewRoom({ ...newRoom, floorNumber: e.target.value })}
              style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "9px 12px" }}
            />
            <button className="button primary" type="submit">Add Room</button>
          </form>

          {editingRoom && (
            <form
              onSubmit={saveRoomEdit}
              className="dash-panel"
              style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}
            >
              <input
                value={editingRoom.roomNumber}
                onChange={(e) => setEditingRoom({ ...editingRoom, roomNumber: e.target.value })}
                placeholder="Room Number"
                required
              />
              <select
                value={editingRoom.roomTypeId}
                onChange={(e) => setEditingRoom({ ...editingRoom, roomTypeId: e.target.value })}
              >
                {roomTypes.map((rt) => (
                  <option key={rt.roomTypeId} value={rt.roomTypeId}>{rt.typeName}</option>
                ))}
              </select>
              <input
                type="number"
                value={editingRoom.floorNumber}
                onChange={(e) => setEditingRoom({ ...editingRoom, floorNumber: e.target.value })}
                required
              />
              <div style={{ display: "flex", gap: 8 }}>
                <button className="button primary" type="submit">Save</button>
                <button className="button secondary" type="button" onClick={() => setEditingRoom(null)}>Cancel</button>
              </div>
            </form>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(235px, 1fr))", gap: 16 }}>
            {enrichedRooms.map((room) => (
              <div key={room.roomId} className="dash-panel" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                <img
                  src={room.imageUrl || "/images/hero-background.jpg"}
                  alt={room.roomNumber}
                  style={{ width: "100%", height: 130, objectFit: "cover", borderRadius: 10 }}
                />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{room.roomNumber} · {room.displayName}</strong>
                  <span style={{ fontSize: 11, fontWeight: 700, color: room.status === "AVAILABLE" ? "#109464" : "#c0392b" }}>
                    {room.status}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: "var(--muted)" }}>${room.nightlyPrice}/night</div>
                <select value={room.status} onChange={(e) => handleStatusChange(room.roomId, e.target.value)}>
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="OCCUPIED">OCCUPIED</option>
                  <option value="CLEANING">CLEANING</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                </select>
                <div style={{ display: "flex", gap: 8 }}>
                  <label className="button secondary" style={{ flex: 1, cursor: "pointer", textAlign: "center" }}>
                    Upload Photo
                    <input type="file" accept="image/*" hidden onChange={(e) => handlePhotoUpload(room.roomId, e)} />
                  </label>
                  <button className="button secondary" onClick={() => setEditingRoom({ ...room })}>Edit</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "bookings" && (
        <div className="dash-panel" style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                <th style={{ padding: 10 }}>ID</th>
                <th style={{ padding: 10 }}>Guest</th>
                <th style={{ padding: 10 }}>Room</th>
                <th style={{ padding: 10 }}>Dates</th>
                <th style={{ padding: 10 }}>Total</th>
                <th style={{ padding: 10 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((res) => (
                <tr key={res.reservationId} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td style={{ padding: 10 }}>#HMS-{res.reservationId}</td>
                  <td style={{ padding: 10 }}>{res.guestName}</td>
                  <td style={{ padding: 10 }}><strong>{res.roomNumber}</strong></td>
                  <td style={{ padding: 10 }}>{res.checkInDate} → {res.checkOutDate}</td>
                  <td style={{ padding: 10 }}><strong>${res.totalAmount}</strong></td>
                  <td style={{ padding: 10 }}>
                    <select value={res.status} onChange={(e) => handleResStatus(res.reservationId, e.target.value)}>
                      <option value="PENDING">PENDING</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="CHECKED_IN">CHECKED_IN</option>
                      <option value="CHECKED_OUT">CHECKED_OUT</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "listings" && <ListingsManager />}

      {/* Enlarged Scannable QR Modal */}
      {zoomQr && activeQrUrl && (
        <Modal
          title={
            walkIn.paymentMethod === "ONLINE" || walkIn.bankChannel === "ONLINE"
              ? "ABA KHQR · Scan to Pay"
              : "ACLEDA QR · Scan to Pay"
          }
          onClose={() => setZoomQr(false)}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#109464" }}>
              ${(walkIn.paymentMethod === "MIX" ? mixBank : estimatedTotal).toFixed(2)}{" "}
              <span style={{ fontSize: 14, fontWeight: 600, color: "#55685d" }}>
                ({Math.round((walkIn.paymentMethod === "MIX" ? mixBank : estimatedTotal) * KHR_RATE).toLocaleString()} ៛)
              </span>
            </div>
            <img
              src={activeQrUrl}
              alt="Large Scannable QR Code"
              style={{
                width: "100%",
                maxWidth: 360,
                borderRadius: 14,
                border: "1px solid #dce3da",
                boxShadow: "0 12px 30px rgba(18, 42, 31, 0.12)",
              }}
            />
            <button className="button primary full-width" onClick={() => setZoomQr(false)}>
              Done Scanning
            </button>
          </div>
        </Modal>
      )}

      {/* Printable Cashier Receipt Modal */}
      {receipt && (
        <Modal title="Cashier Receipt" onClose={() => setReceipt(null)}>
          <div className="pos-receipt-card pos-receipt-printable">
            <div className="pos-receipt-head">
              <h3>CAMP KIRIROM HOTEL</h3>
              <span style={{ fontSize: 12, color: "#55685d" }}>Official Cashier Receipt</span>
            </div>
            <div className="pos-receipt-row"><span>Receipt #:</span><strong>HMS-{receipt.reservationId}</strong></div>
            <div className="pos-receipt-row"><span>Cashier:</span><span>{receipt.cashier}</span></div>
            <div className="pos-receipt-row"><span>Guest:</span><strong>{receipt.guestName}</strong></div>
            <div className="pos-receipt-row"><span>Phone:</span><span>{receipt.guestPhone}</span></div>
            <div className="pos-receipt-row"><span>Room:</span><strong>{receipt.roomNumber}</strong></div>
            <div className="pos-receipt-row"><span>Stay:</span><span>{receipt.checkInDate} → {receipt.checkOutDate}</span></div>

            <div className="pos-receipt-total">
              {receipt.paymentMethod === "MIX" ? (
                <>
                  <div className="pos-receipt-row"><span>Cash Paid:</span><span>${Number(receipt.cashPaid).toFixed(2)}</span></div>
                  <div className="pos-receipt-row"><span>{receipt.bankLabel} Paid:</span><span>${Number(receipt.bankPaid).toFixed(2)}</span></div>
                </>
              ) : (
                <div className="pos-receipt-row">
                  <span>Payment Method:</span>
                  <strong>{receipt.paymentMethod === "CASH" ? "Cash" : receipt.bankLabel}</strong>
                </div>
              )}
              <div className="pos-receipt-row" style={{ fontSize: 16, fontWeight: 800, marginTop: 4 }}>
                <span>Total Paid (USD):</span>
                <span>${Number(receipt.totalAmount).toFixed(2)}</span>
              </div>
              <div className="pos-receipt-row" style={{ fontSize: 12, color: "#55685d" }}>
                <span>Total (KHR):</span>
                <span>{Math.round(Number(receipt.totalAmount) * KHR_RATE).toLocaleString()} ៛</span>
              </div>
            </div>

            <div style={{ textAlign: "center", fontSize: 11.5, color: "#55685d" }}>
              Thank you for staying at CAMP Kirirom!
            </div>

            <div className="no-print" style={{ display: "flex", gap: 8, marginTop: 6 }}>
              <button className="button primary" style={{ flex: 1 }} onClick={() => window.print()}>
                Print Receipt
              </button>
              <button className="button secondary" onClick={() => setReceipt(null)}>
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </DashboardShell>
  );
}
