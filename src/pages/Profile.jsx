import "./Profile.css";
import Icon from "../components/Icon";
import BookingList from "../components/BookingList";
import AuthExperience from "../components/AuthExperience";
import { mediaService } from "../services";
import { useLang } from "../context/LanguageContext";

export default function Profile({
  user, setUser,
  bookings,
  navigate,
  editing, setEditing,
  message, setMessage,
  demoProfiles, setDemoProfiles,
  setAuth,
}) {
  const { L } = useLang();
  const handleAuthSuccess = (res, phone, mode, fullName) => {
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
    setMessage(
      mode === "signup"
        ? "Your account has been verified and created!"
        : "Welcome back! You are now logged in."
    );
  };

  if (!user) {
    return (
      <div style={{ padding: "28px 0 12px", maxWidth: 960, margin: "0 auto" }}>
        {message && (
          <p className="success-message" role="status" style={{ marginBottom: 18 }}>
            {message}
          </p>
        )}
        <AuthExperience initialMode="login" onSuccess={handleAuthSuccess} />
      </div>
    );
  }

  return (
    <>
      <section className="page-intro compact-intro">
        <span className="eyebrow">{L("YOUR LITTLE CORNER OF CAMP", "គណនី CAMP របស់អ្នក")}</span>
        <h1>
          {user
            ? `${L("Hello,", "សួស្តី")} ${user.name.split(" ")[0]}.`
            : L("Good to have you here.", "សូមស្វាគមន៍។")}
        </h1>
        <p>
          {user
            ? L("Your details, your travels, your next adventure.", "ព័ត៌មានផ្ទាល់ខ្លួន និងប្រវត្តិការកក់របស់អ្នក។")
            : L("Make yourself at home. Your next adventure starts here.", "សូមចូលគណនី ដើម្បីគ្រប់គ្រងការកក់របស់អ្នក។")}
        </p>
      </section>

      <div className="profile-layout">
        <section className="profile-card">
          <div className="profile-avatar" style={{ overflow: "hidden" }}>
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : user ? (
              user.name.charAt(0).toUpperCase()
            ) : (
              <Icon name="user" size={31} />
            )}
          </div>
          <h2>{user ? user.name : "A little more you."}</h2>
          <p>
            {user
              ? user.email
              : "Try the CAMP account experience to see your profile and stays together."}
          </p>

          {user ? (
            <>
              <dl className="profile-details">
                <dt>{L("Full name", "ឈ្មោះពេញ")}</dt>
                <dd>{user.name}</dd>
                <dt>{L("Email address", "អ៊ីមែល")}</dt>
                <dd>{user.email}</dd>
                <dt>{L("Phone number", "លេខទូរស័ព្ទ")}</dt>
                <dd>{user.phone || L("Not added yet", "មិនទាន់បន្ថែម")}</dd>
              </dl>

              {editing && (
                <form
                  className="edit-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const phone = String(new FormData(e.currentTarget).get("phone"));
                    setUser({ ...user, phone });
                    setDemoProfiles((profiles) =>
                      profiles.map((profile) =>
                        profile.email === user.email ? { ...profile, phone } : profile,
                      ),
                    );
                    setEditing(false);
                    setMessage(L("Your phone number has been updated.", "លេខទូរស័ព្ទត្រូវបានកែប្រែ។"));
                  }}
                >
                  <label>
                    {L("Phone number", "លេខទូរស័ព្ទ")}
                    <input name="phone" type="tel" defaultValue={user.phone} required />
                  </label>
                  <button className="button primary">{L("Save phone number", "រក្សាទុកលេខទូរស័ព្ទ")}</button>
                  <button type="button" className="text-link" onClick={() => setEditing(false)}>
                    {L("Cancel", "បោះបង់")}
                  </button>
                </form>
              )}

              <button
                className="button primary full-width"
                onClick={() => setEditing(!editing)}
              >
                {L("Edit phone number", "កែប្រែលេខទូរស័ព្ទ")}
              </button>
              <label className="button secondary full-width" style={{ cursor: "pointer" }}>
                {L("Upload profile photo", "ប្តូររូបភាពប្រវត្តិរូប")}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const res = await mediaService.uploadAvatar(file);
                      const updated = { ...user, avatarUrl: res.avatarUrl };
                      localStorage.setItem("camp_user", JSON.stringify(updated));
                      setUser(updated);
                      setMessage("Profile photo uploaded successfully.");
                    } catch (err) {
                      setMessage(err.message);
                    }
                  }}
                />
              </label>
              <button
                className="button secondary full-width"
                onClick={() => {
                  localStorage.removeItem("camp_token");
                  localStorage.removeItem("camp_user");
                  setUser(null);
                  setEditing(false);
                  setMessage("You've logged out.");
                }}
              >
                <Icon name="logout" size={16} />
                {L("Log out", "ចាកចេញ")}
              </button>
            </>
          ) : (
            <>
              <button className="button primary full-width" onClick={() => setAuth("signup")}>
                Create an account <Icon name="arrow" size={16} />
              </button>
              <button className="button secondary full-width" onClick={() => setAuth("login")}>
                Log in
              </button>
            </>
          )}

          {message && (
            <p className="success-message" role="status">{message}</p>
          )}
        </section>

        <section className="profile-history">
          <div className="section-heading">
            <div>
              <h2>{L("Booking history", "ប្រវត្តិការកក់")}</h2>
              <p>{L("Your stays, all in one little place.", "ការកក់ទាំងអស់របស់អ្នកនៅទីនេះ។")}</p>
            </div>
            <Icon name="calendar" size={23} />
          </div>
          {bookings.length ? (
            <BookingList bookings={bookings} />
          ) : (
            <div className="empty-state">
              <Icon name="calendar" size={36} />
              <h3>{L("A blank page for new memories.", "មិនទាន់មានប្រវត្តិការកក់នៅឡើយទេ។")}</h3>
              <p>{L("Your booking history will appear here after you try a reservation.", "ប្រវត្តិការកក់របស់អ្នកនឹងបង្ហាញនៅទីនេះបន្ទាប់ពីអ្នកកក់បន្ទប់។")}</p>
              <button className="text-link" onClick={() => navigate("Home")}>
                {L("Explore stays", "ស្វែងរកកន្លែងស្នាក់នៅ")} <Icon name="arrow" size={16} />
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
