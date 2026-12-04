import { useEffect, useState } from "react";
import { listingService } from "../services";

export default function ListingsManager() {
  const [listings, setListings] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    listingType: "RESORT",
    roomCode: "",
    availabilityStatus: "AVAILABLE",
    location: "Kirirom Mountain, Cambodia",
    pricePerNight: "",
    amenities: "Wi-Fi, Breakfast, Pine View",
    description: "",
  });

  const loadListings = async () => {
    setError("");
    try {
      const data = await listingService.getListings();
      setListings(data || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadListings();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setPhotoFiles([]);
    setForm({
      name: "",
      listingType: "RESORT",
      roomCode: "",
      availabilityStatus: "AVAILABLE",
      location: "Kirirom Mountain, Cambodia",
      pricePerNight: "",
      amenities: "Wi-Fi, Breakfast, Pine View",
      description: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);
    try {
      const payload = {
        ...form,
        pricePerNight: Number(form.pricePerNight || 0),
      };
      const saved = editingId
        ? await listingService.updateListing(editingId, payload)
        : await listingService.createListing(payload);

      if (photoFiles.length > 0 && saved?.listingId) {
        await listingService.uploadPhotos(saved.listingId, photoFiles);
      }

      setMessage(
        editingId
          ? `Updated "${saved.name}"!`
          : `Published "${saved.name}" to ${saved.listingType} page!`
      );
      resetForm();
      loadListings();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUploadCardPhoto = async (listingId, e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setMessage("");
    setError("");
    try {
      await listingService.uploadPhotos(listingId, files);
      setMessage(`${files.length} photo(s) uploaded to Cloudflare R2!`);
      loadListings();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (listingId, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    setError("");
    setMessage("");
    try {
      await listingService.deleteListing(listingId);
      setMessage(`Deleted "${name}".`);
      loadListings();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {message && <div className="success-message">{message}</div>}
      {error && <div className="form-message">{error}</div>}

      <form onSubmit={handleSubmit} className="dash-panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div>
            <span className="eyebrow">PUBLISH TO PUBLIC WEBSITE</span>
            <h3 style={{ marginTop: 4 }}>
              {editingId ? "Edit Resort / Hotel Listing" : "Add New Resort or Hotel"}
            </h3>
          </div>
          {editingId && (
            <button type="button" className="button secondary" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10 }}>
          <input
            required
            placeholder="Name (e.g. Kirirom Pine Resort)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
          />
          <select
            value={form.listingType}
            onChange={(e) => setForm({ ...form, listingType: e.target.value })}
            style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
          >
            <option value="RESORT">RESORT (Shows in Resort tab)</option>
            <option value="HOTEL">HOTEL (Shows in Hotel tab)</option>
          </select>
          <input
            placeholder="Room ID (e.g. HT-101 or RS-201)"
            value={form.roomCode}
            onChange={(e) => setForm({ ...form, roomCode: e.target.value })}
            style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
          />
          <select
            value={form.availabilityStatus}
            onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
            style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
          >
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="BOOKED">BOOKED</option>
          </select>
          <input
            required
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
          />
          <input
            required
            type="number"
            step="0.01"
            min="0"
            placeholder="Price per night ($)"
            value={form.pricePerNight}
            onChange={(e) => setForm({ ...form, pricePerNight: e.target.value })}
            style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
          />
        </div>

        <input
          placeholder="Amenities (comma-separated, e.g. Pool, Spa, Breakfast, Camping)"
          value={form.amenities}
          onChange={(e) => setForm({ ...form, amenities: e.target.value })}
          style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
        />

        <textarea
          rows={3}
          required
          placeholder="Write description for guests..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          style={{
            border: "1px solid var(--line)",
            borderRadius: 10,
            padding: "10px 12px",
            fontFamily: "inherit",
            fontSize: 13.5,
            resize: "vertical",
          }}
        />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <label className="button secondary" style={{ cursor: "pointer" }}>
            {photoFiles.length > 0
              ? `Selected ${photoFiles.length} photo(s)`
              : "Choose Photos (Select 1 or more)"}
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => setPhotoFiles(Array.from(e.target.files || []))}
            />
          </label>
          <button type="submit" className="button primary" disabled={saving}>
            {saving ? "Saving…" : editingId ? "Save Changes" : "Publish Listing"}
          </button>
        </div>
      </form>

      <div className="dash-panel">
        <h3 style={{ marginBottom: 14 }}>Published Resorts &amp; Hotels ({listings.length})</h3>
        {listings.length === 0 ? (
          <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
            No resorts or hotels published yet. Use the form above to add your first listing with a photo and description!
          </p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
            {listings.map((item) => (
              <div
                key={item.listingId}
                style={{
                  border: "1px solid var(--line)",
                  borderRadius: 14,
                  padding: 14,
                  background: "#f9faf6",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <img
                  src={item.imageUrl || "/images/hero-background.jpg"}
                  alt={item.name}
                  style={{ width: "100%", height: 145, objectFit: "cover", borderRadius: 10 }}
                />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong>{item.roomCode ? `[${item.roomCode}] ` : ""}{item.name}</strong>
                  <span style={{ fontSize: 11, fontWeight: 700, color: (item.availabilityStatus || "AVAILABLE") === "AVAILABLE" ? "#109464" : "#c0392b" }}>
                    {item.availabilityStatus || "AVAILABLE"}
                  </span>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                  {item.location} · <strong>${Number(item.pricePerNight || 0).toFixed(2)}/night</strong>
                </div>
                <p style={{ fontSize: 12.5, color: "#36493e", lineHeight: 1.5 }}>
                  {item.description || "No description"}
                </p>
                <div style={{ display: "flex", gap: 6, marginTop: "auto", flexWrap: "wrap" }}>
                  <label className="button secondary" style={{ cursor: "pointer", flex: 1, textAlign: "center" }}>
                    Add Photos
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      hidden
                      onChange={(e) => handleUploadCardPhoto(item.listingId, e)}
                    />
                  </label>
                  <button
                    className="button secondary"
                    onClick={() => {
                      setEditingId(item.listingId);
                      setForm({
                        name: item.name || "",
                        listingType: item.listingType || "RESORT",
                        roomCode: item.roomCode || "",
                        availabilityStatus: item.availabilityStatus || "AVAILABLE",
                        location: item.location || "",
                        pricePerNight: String(item.pricePerNight || ""),
                        amenities: item.amenities || "",
                        description: item.description || "",
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="button secondary"
                    onClick={() => handleDelete(item.listingId, item.name)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
