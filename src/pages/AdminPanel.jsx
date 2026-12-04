import { useEffect, useState } from "react";
import DashboardShell from "../components/DashboardShell";
import ListingsManager from "../components/ListingsManager";
import { DonutPieChart, RevenueLineChart } from "../components/Charts";
import {
  adminService,
  auditService,
  financeService,
  paymentService,
  reservationService,
  roomService,
} from "../services";
import { dateAfter } from "../data/hotels";

const EXPENSE_CATEGORIES = [
  "Kitchen & Dining",
  "Spa Supplies",
  "Camping & Grounds",
  "Utilities & Maintenance",
  "Staff Payroll",
  "Marketing & Fuel",
  "Other",
];

export default function AdminPanel({ user, onLogout }) {
  const [tab, setTab] = useState("overview");
  const [rooms, setRooms] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [users, setUsers] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [reportFrom, setReportFrom] = useState("");
  const [reportTo, setReportTo] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [newStaff, setNewStaff] = useState({
    username: "",
    email: "",
    password: "",
    fullName: "",
    position: "Cashier Desk",
    phone: "",
    role: "RECEPTIONIST",
  });

  const [newExpense, setNewExpense] = useState({
    title: "",
    category: "Kitchen & Dining",
    amount: "",
    paymentMethod: "CASH",
    expenseDate: dateAfter(0),
    notes: "",
  });

  const loadAll = async () => {
    setError("");
    try {
      const [r, res, pays, exp, usr, stf, logs] = await Promise.all([
        roomService.getRooms(),
        reservationService.getReservations(),
        paymentService.getPayments().catch(() => []),
        financeService.getExpenses().catch(() => []),
        adminService.getUsers().catch(() => []),
        adminService.getStaff().catch(() => []),
        auditService.getLogs().catch(() => []),
      ]);
      setRooms(r || []);
      setReservations(res || []);
      setPayments(pays || []);
      setExpenses(exp || []);
      setUsers(usr || []);
      setStaffList(stf || []);
      setAuditLogs(logs || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      await adminService.createStaff(newStaff);
      setNewStaff({
        username: "",
        email: "",
        password: "",
        fullName: "",
        position: "Cashier Desk",
        phone: "",
        role: "RECEPTIONIST",
      });
      setMessage("Staff account created!");
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      await financeService.createExpense({
        ...newExpense,
        amount: Number(newExpense.amount),
      });
      setNewExpense({
        title: "",
        category: "Kitchen & Dining",
        amount: "",
        paymentMethod: "CASH",
        expenseDate: dateAfter(0),
        notes: "",
      });
      setMessage("Expense recorded!");
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm("Delete this expense record?")) return;
    try {
      await financeService.deleteExpense(expenseId);
      setMessage("Expense deleted.");
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleUser = async (userId) => {
    try {
      await adminService.toggleUserActive(userId);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await adminService.updateUserRole(userId, role);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteUser = async (userId, username) => {
    if (!window.confirm(`Delete user "${username}"? This cannot be undone.`)) return;
    setError("");
    setMessage("");
    try {
      await adminService.deleteUser(userId);
      setMessage(`User "${username}" deleted.`);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRoomStatus = async (roomId, status) => {
    try {
      await roomService.updateRoomStatus(roomId, status);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResStatus = async (resId, status) => {
    try {
      await reservationService.updateStatus(resId, status);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const totalRevenue = payments.reduce((s, p) => s + Number(p.amount || 0), 0);
  const totalExpenses = expenses.reduce((s, ex) => s + Number(ex.amount || 0), 0);
  const netCashflow = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? ((netCashflow / totalRevenue) * 100).toFixed(1) : "0.0";

  const methodTotals = ["ONLINE", "BANK_TRANSFER", "CREDIT_CARD", "CASH"].map((m) => ({
    key: m,
    label:
      m === "ONLINE"
        ? "ABA KHQR"
        : m === "BANK_TRANSFER"
          ? "ACLEDA Bank"
          : m === "CREDIT_CARD"
            ? "Visa / Card"
            : "Cash",
    inflow: payments
      .filter((p) => p.paymentMethod === m)
      .reduce((s, p) => s + Number(p.amount || 0), 0),
    outflow: expenses
      .filter((ex) => ex.paymentMethod === m)
      .reduce((s, ex) => s + Number(ex.amount || 0), 0),
  })).map((item) => ({
    ...item,
    value: item.inflow,
    net: item.inflow - item.outflow,
  }));

  const expenseCategoryPie = EXPENSE_CATEGORIES.map((cat) => ({
    label: cat,
    value: expenses
      .filter((ex) => ex.category === cat)
      .reduce((s, ex) => s + Number(ex.amount || 0), 0),
  })).filter((item) => item.value > 0);

  const occupancyRate = rooms.length
    ? Math.round((rooms.filter((r) => r.status === "OCCUPIED").length / rooms.length) * 100)
    : 0;
  const availableRooms = rooms.filter((r) => r.status === "AVAILABLE").length;
  const staffCount = staffList.length || users.filter((u) => u.role === "RECEPTIONIST").length;

  const roomStatusPie = ["AVAILABLE", "OCCUPIED", "CLEANING", "MAINTENANCE"].map((st) => ({
    label: st,
    value: rooms.filter((r) => r.status === st).length,
  }));

  const dateMap = {};
  reservations.forEach((r) => {
    const key = r.checkInDate || "Today";
    dateMap[key] = (dateMap[key] || 0) + Number(r.totalAmount || 0);
  });
  const lineData = Object.entries(dateMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([label, value]) => ({ label: label.slice(5), value }));

  // Unified Cash Flow Ledger
  const cashflowLedger = [
    ...payments.map((p) => ({
      id: `IN-${p.paymentId}`,
      date: (p.paymentDate || "").slice(0, 10),
      type: "INFLOW",
      title: `Room ${p.roomNumber} · ${p.guestName}`,
      category: "Room Revenue",
      method: p.paymentMethod,
      amount: Number(p.amount || 0),
    })),
    ...expenses.map((ex) => ({
      id: `OUT-${ex.expenseId}`,
      date: ex.expenseDate || "",
      type: "OUTFLOW",
      title: ex.title,
      category: ex.category,
      method: ex.paymentMethod,
      amount: Number(ex.amount || 0),
    })),
  ].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  // Filtered Accounting Statement by date range
  const inRange = (d) => {
    if (!d) return true;
    if (reportFrom && d < reportFrom) return false;
    if (reportTo && d > reportTo) return false;
    return true;
  };
  const stmtPayments = payments.filter((p) => inRange((p.paymentDate || "").slice(0, 10)));
  const stmtExpenses = expenses.filter((ex) => inRange(ex.expenseDate));
  const stmtRevenue = stmtPayments.reduce((s, p) => s + Number(p.amount || 0), 0);
  const stmtExpenseTotal = stmtExpenses.reduce((s, ex) => s + Number(ex.amount || 0), 0);
  const stmtNetProfit = stmtRevenue - stmtExpenseTotal;
  const stmtMargin = stmtRevenue > 0 ? ((stmtNetProfit / stmtRevenue) * 100).toFixed(1) : "0.0";

  const exportAccountingCsv = () => {
    const rows = [
      ["Type", "Date", "Description", "Category / Method", "Amount (USD)"],
      ...stmtPayments.map((p) => [
        "REVENUE",
        (p.paymentDate || "").slice(0, 10),
        `Room ${p.roomNumber} - ${p.guestName}`,
        p.paymentMethod,
        Number(p.amount || 0).toFixed(2),
      ]),
      ...stmtExpenses.map((ex) => [
        "EXPENSE",
        ex.expenseDate,
        ex.title,
        `${ex.category} (${ex.paymentMethod})`,
        `-${Number(ex.amount || 0).toFixed(2)}`,
      ]),
      ["SUMMARY", "", "Total Revenue", "", stmtRevenue.toFixed(2)],
      ["SUMMARY", "", "Total Expenses", "", `-${stmtExpenseTotal.toFixed(2)}`],
      ["SUMMARY", "", "Net Profit / (Loss)", "", stmtNetProfit.toFixed(2)],
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `camp-accounting-statement-${dateAfter(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const guestUsers = users.filter((u) => u.role === "GUEST");
  const staffUsers = users.filter((u) => u.role !== "GUEST");

  const filteredGuests = guestUsers.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    return (
      !q ||
      (u.username || "").toLowerCase().includes(q) ||
      (u.fullName || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.phone || "").toLowerCase().includes(q)
    );
  });

  const navSections = [
    {
      label: "Overview",
      items: [{ id: "overview", label: "Dashboard", icon: "spark" }],
    },
    {
      label: "Hotel & Operations",
      items: [
        { id: "listings", label: "Resorts & Hotels", icon: "spark" },
        { id: "rooms", label: "Rooms & Status", icon: "bed", badge: rooms.length },
        { id: "bookings", label: "Reservations", icon: "calendar", badge: reservations.length },
      ],
    },
    {
      label: "Finance & Accounting",
      items: [
        { id: "cashflow", label: "Cash Flow", icon: "spark" },
        { id: "expenses", label: "Shop & Expenses", icon: "tag", badge: expenses.length },
        { id: "accounting", label: "Reports & Statement", icon: "calendar" },
        { id: "transactions", label: "Transactions", icon: "tag", badge: payments.length },
      ],
    },
    {
      label: "Access Control",
      items: [
        { id: "staff", label: "Staff Cashiers", icon: "bed", badge: staffCount },
        { id: "users", label: "Guest Users", icon: "user", badge: guestUsers.length },
        { id: "audit", label: "Audit Log", icon: "shield", badge: auditLogs.length },
      ],
    },
  ];

  const titles = {
    overview: "Business Overview Dashboard",
    listings: "Manage Resorts & Hotels (Photos & Descriptions)",
    rooms: "Rooms & Housekeeping",
    bookings: "All Reservations",
    cashflow: "Cash Flow & Account Balances",
    expenses: "Shop & Resort Expenses",
    accounting: "Financial Reports & Accounting Statement",
    transactions: "Payment Transactions",
    staff: "Staff Cashiers & Desk Control",
    users: "Guest Users & Account Control",
    audit: "SQL Server Audit Log",
  };

  return (
    <DashboardShell
      brandTitle="CAMP Kirirom"
      brandSubtitle="Admin Command Center"
      headerTitle={titles[tab] || "Dashboard"}
      navSections={navSections}
      activeTab={tab}
      onSelectTab={setTab}
      user={user}
      onLogout={onLogout}
      headerAction={
        <button className="button primary" onClick={loadAll}>
          Refresh Data
        </button>
      }
    >
      {message && <div className="success-message">{message}</div>}
      {error && <div className="form-message">{error}</div>}

      {tab === "overview" && (
        <>
          <div className="dash-hero-banner">
            <div>
              <span className="dash-hero-total-label">Net Hotel Cash Flow (Revenue − Expenses)</span>
              <div className="dash-hero-total-amount">${netCashflow.toFixed(2)}</div>
              <div className="dash-hero-sub">
                Revenue ${totalRevenue.toFixed(2)} − Expenses ${totalExpenses.toFixed(2)} · Margin {profitMargin}%
              </div>
            </div>

            <div className="dash-hero-mini-grid">
              {methodTotals.map((m) => (
                <div key={m.label} className="dash-hero-mini">
                  <span>{m.label}</span>
                  <strong>${m.net.toFixed(2)}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="dash-kpi-row">
            <div className="dash-kpi-card">
              <span>Total Rooms</span>
              <strong>{rooms.length}</strong>
            </div>
            <div className="dash-kpi-card">
              <span>Available Now</span>
              <strong>{availableRooms}</strong>
            </div>
            <div className="dash-kpi-card">
              <span>Occupancy Rate</span>
              <strong>{occupancyRate}%</strong>
            </div>
            <div className="dash-kpi-card">
              <span>Staff Cashiers</span>
              <strong>{staffCount}</strong>
            </div>
            <div className="dash-kpi-card">
              <span>Registered Users</span>
              <strong>{users.length}</strong>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 18 }}>
            <div className="dash-panel">
              <h3 style={{ marginBottom: 12 }}>Revenue Line Graph</h3>
              <RevenueLineChart data={lineData} />
            </div>
            <div className="dash-panel">
              <h3 style={{ marginBottom: 12 }}>Cashflow Pie Chart</h3>
              <DonutPieChart items={methodTotals} />
            </div>
            <div className="dash-panel">
              <h3 style={{ marginBottom: 12 }}>Room Status Pie Chart</h3>
              <DonutPieChart items={roomStatusPie} prefix="" />
            </div>
          </div>
        </>
      )}

      {tab === "cashflow" && (
        <>
          <div className="dash-kpi-row">
            <div className="dash-kpi-card">
              <span>Total Cash Inflows</span>
              <strong style={{ color: "#109464" }}>+${totalRevenue.toFixed(2)}</strong>
            </div>
            <div className="dash-kpi-card">
              <span>Total Shop &amp; Resort Expenses</span>
              <strong style={{ color: "#c0392b" }}>-${totalExpenses.toFixed(2)}</strong>
            </div>
            <div className="dash-kpi-card">
              <span>Net Cash Position</span>
              <strong>${netCashflow.toFixed(2)}</strong>
            </div>
          </div>

          <div className="dash-panel">
            <h3 style={{ marginBottom: 12 }}>Account Balances by Payment Channel</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
              {methodTotals.map((m) => (
                <div key={m.key} style={{ border: "1px solid var(--line)", borderRadius: 12, padding: 14, background: "#f9faf6" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)" }}>{m.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "var(--green)", margin: "4px 0" }}>
                    ${m.net.toFixed(2)}
                  </div>
                  <div style={{ fontSize: 12, color: "#4f6357" }}>
                    In: +${m.inflow.toFixed(2)} · Out: -${m.outflow.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dash-panel" style={{ overflowX: "auto" }}>
            <h3 style={{ marginBottom: 12 }}>Unified Cash Flow Ledger ({cashflowLedger.length} entries)</h3>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                  <th style={{ padding: 10 }}>Date</th>
                  <th style={{ padding: 10 }}>Type</th>
                  <th style={{ padding: 10 }}>Description</th>
                  <th style={{ padding: 10 }}>Category</th>
                  <th style={{ padding: 10 }}>Channel</th>
                  <th style={{ padding: 10 }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {cashflowLedger.map((row) => (
                  <tr key={row.id} style={{ borderBottom: "1px solid var(--line)" }}>
                    <td style={{ padding: 10 }}>{row.date}</td>
                    <td style={{ padding: 10 }}>
                      <span style={{
                        padding: "3px 8px",
                        borderRadius: 999,
                        fontSize: 11,
                        fontWeight: 700,
                        background: row.type === "INFLOW" ? "#e8f6ee" : "#fdecea",
                        color: row.type === "INFLOW" ? "#109464" : "#c0392b",
                      }}>
                        {row.type}
                      </span>
                    </td>
                    <td style={{ padding: 10 }}><strong>{row.title}</strong></td>
                    <td style={{ padding: 10 }}>{row.category}</td>
                    <td style={{ padding: 10 }}>{row.method}</td>
                    <td style={{ padding: 10, fontWeight: 700, color: row.type === "INFLOW" ? "#109464" : "#c0392b" }}>
                      {row.type === "INFLOW" ? "+" : "-"}${row.amount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "expenses" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 18 }}>
            <form onSubmit={handleCreateExpense} className="dash-panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <h3>Record Shop / Resort Expense</h3>
              <input
                required
                placeholder="Expense title (e.g. Breakfast stock, Firewood)"
                value={newExpense.title}
                onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
                style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <select
                  value={newExpense.category}
                  onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                  style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Amount ($)"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                  style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <select
                  value={newExpense.paymentMethod}
                  onChange={(e) => setNewExpense({ ...newExpense, paymentMethod: e.target.value })}
                  style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
                >
                  <option value="CASH">Cash Drawer</option>
                  <option value="ONLINE">ABA KHQR</option>
                  <option value="BANK_TRANSFER">ACLEDA Bank</option>
                  <option value="CREDIT_CARD">Visa / Card</option>
                </select>
                <input
                  type="date"
                  required
                  value={newExpense.expenseDate}
                  onChange={(e) => setNewExpense({ ...newExpense, expenseDate: e.target.value })}
                  style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
                />
              </div>
              <input
                placeholder="Notes (optional)"
                value={newExpense.notes}
                onChange={(e) => setNewExpense({ ...newExpense, notes: e.target.value })}
                style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "10px 12px" }}
              />
              <button className="button primary" type="submit">Add Expense</button>
            </form>

            <div className="dash-panel">
              <h3 style={{ marginBottom: 12 }}>Expenses by Category</h3>
              {expenseCategoryPie.length > 0 ? (
                <DonutPieChart items={expenseCategoryPie} />
              ) : (
                <p style={{ color: "var(--muted)", fontSize: 13 }}>No expenses recorded yet.</p>
              )}
            </div>
          </div>

          <div className="dash-panel" style={{ overflowX: "auto" }}>
            <h3 style={{ marginBottom: 12 }}>All Shop &amp; Resort Expenses ({expenses.length})</h3>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                  <th style={{ padding: 10 }}>Date</th>
                  <th style={{ padding: 10 }}>Title</th>
                  <th style={{ padding: 10 }}>Category</th>
                  <th style={{ padding: 10 }}>Method</th>
                  <th style={{ padding: 10 }}>Amount</th>
                  <th style={{ padding: 10 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((ex) => (
                  <tr key={ex.expenseId} style={{ borderBottom: "1px solid var(--line)" }}>
                    <td style={{ padding: 10 }}>{ex.expenseDate}</td>
                    <td style={{ padding: 10 }}>
                      <strong>{ex.title}</strong>
                      {ex.notes && <div style={{ fontSize: 12, color: "var(--muted)" }}>{ex.notes}</div>}
                    </td>
                    <td style={{ padding: 10 }}>{ex.category}</td>
                    <td style={{ padding: 10 }}>{ex.paymentMethod}</td>
                    <td style={{ padding: 10, color: "#c0392b", fontWeight: 700 }}>-${Number(ex.amount).toFixed(2)}</td>
                    <td style={{ padding: 10 }}>
                      <button className="button secondary" onClick={() => handleDeleteExpense(ex.expenseId)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "accounting" && (
        <>
          <div className="dash-panel" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                From:{" "}
                <input
                  type="date"
                  value={reportFrom}
                  onChange={(e) => setReportFrom(e.target.value)}
                  style={{ border: "1px solid var(--line)", borderRadius: 8, padding: "6px 10px" }}
                />
              </label>
              <label style={{ fontSize: 12, fontWeight: 700 }}>
                To:{" "}
                <input
                  type="date"
                  value={reportTo}
                  onChange={(e) => setReportTo(e.target.value)}
                  style={{ border: "1px solid var(--line)", borderRadius: 8, padding: "6px 10px" }}
                />
              </label>
              {(reportFrom || reportTo) && (
                <button className="button secondary" onClick={() => { setReportFrom(""); setReportTo(""); }}>
                  All Time
                </button>
              )}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="button secondary" onClick={exportAccountingCsv}>Export CSV</button>
              <button className="button primary" onClick={() => window.print()}>Print Statement</button>
            </div>
          </div>

          <div className="dash-panel">
            <div style={{ borderBottom: "2px solid #162920", paddingBottom: 12, marginBottom: 18, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div>
                <span className="eyebrow">CAMP KIRIROM MOUNTAIN RESORT</span>
                <h2 style={{ marginTop: 4 }}>Income Statement &amp; Accounting Report</h2>
              </div>
              <div style={{ textAlign: "right", fontSize: 13, color: "var(--muted)" }}>
                <div>Period: {reportFrom || "Start"} → {reportTo || "Present"}</div>
                <div>Generated: {dateAfter(0)}</div>
              </div>
            </div>

            <div style={{ display: "grid", gap: 18 }}>
              <div>
                <h4 style={{ marginBottom: 8, color: "#109464" }}>1. Operating Revenue (Room &amp; Resort Sales)</h4>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                  <tbody>
                    {["ONLINE", "BANK_TRANSFER", "CREDIT_CARD", "CASH"].map((m) => {
                      const amt = stmtPayments.filter((p) => p.paymentMethod === m).reduce((s, p) => s + Number(p.amount || 0), 0);
                      return (
                        <tr key={m} style={{ borderBottom: "1px solid var(--line)" }}>
                          <td style={{ padding: "8px 4px" }}>{m === "ONLINE" ? "ABA KHQR" : m === "BANK_TRANSFER" ? "ACLEDA Bank" : m === "CREDIT_CARD" ? "Visa / Card" : "Cash"}</td>
                          <td style={{ padding: "8px 4px", textAlign: "right", fontWeight: 600 }}>${amt.toFixed(2)}</td>
                        </tr>
                      );
                    })}
                    <tr style={{ background: "#eef6ed", fontWeight: 800 }}>
                      <td style={{ padding: "10px 6px" }}>Total Gross Revenue</td>
                      <td style={{ padding: "10px 6px", textAlign: "right", color: "#109464" }}>${stmtRevenue.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div>
                <h4 style={{ marginBottom: 8, color: "#c0392b" }}>2. Operating &amp; Shop Expenses</h4>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                  <tbody>
                    {EXPENSE_CATEGORIES.map((cat) => {
                      const amt = stmtExpenses.filter((ex) => ex.category === cat).reduce((s, ex) => s + Number(ex.amount || 0), 0);
                      if (amt === 0) return null;
                      return (
                        <tr key={cat} style={{ borderBottom: "1px solid var(--line)" }}>
                          <td style={{ padding: "8px 4px" }}>{cat}</td>
                          <td style={{ padding: "8px 4px", textAlign: "right", fontWeight: 600 }}>-${amt.toFixed(2)}</td>
                        </tr>
                      );
                    })}
                    <tr style={{ background: "#fdecea", fontWeight: 800 }}>
                      <td style={{ padding: "10px 6px" }}>Total Operating Expenses</td>
                      <td style={{ padding: "10px 6px", textAlign: "right", color: "#c0392b" }}>-${stmtExpenseTotal.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div style={{
                background: "#122a1f",
                color: "#fff",
                borderRadius: 14,
                padding: "18px 20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 12,
              }}>
                <div>
                  <div style={{ fontSize: 12, opacity: 0.8 }}>NET PROFIT / (LOSS)</div>
                  <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>Profit Margin: {stmtMargin}%</div>
                </div>
                <strong style={{ fontSize: 28 }}>${stmtNetProfit.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        </>
      )}

      {tab === "listings" && <ListingsManager />}

      {tab === "rooms" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 16 }}>
          {rooms.map((room) => (
            <div key={room.roomId} className="dash-panel" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
              <img
                src={room.imageUrl || "/images/the-urban-siem-reap.jpg"}
                alt={room.roomNumber}
                style={{ width: "100%", height: 135, objectFit: "cover", borderRadius: 10 }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>Room {room.roomNumber}</strong>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--green)" }}>{room.status}</span>
              </div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}>{room.typeName} · ${room.baseRate}/night</div>
              <select value={room.status} onChange={(e) => handleRoomStatus(room.roomId, e.target.value)}>
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="OCCUPIED">OCCUPIED</option>
                <option value="CLEANING">CLEANING</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === "bookings" && (
        <div className="dash-panel" style={{ overflowX: "auto" }}>
          <h3 style={{ marginBottom: 12 }}>All Reservations ({reservations.length})</h3>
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

      {tab === "transactions" && (
        <div className="dash-panel" style={{ overflowX: "auto" }}>
          <h3 style={{ marginBottom: 12 }}>Payment Transactions ({payments.length})</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                <th style={{ padding: 10 }}>ID</th>
                <th style={{ padding: 10 }}>Guest</th>
                <th style={{ padding: 10 }}>Room</th>
                <th style={{ padding: 10 }}>Method</th>
                <th style={{ padding: 10 }}>Amount</th>
                <th style={{ padding: 10 }}>Date</th>
                <th style={{ padding: 10 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.paymentId} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td style={{ padding: 10 }}>#PAY-{p.paymentId}</td>
                  <td style={{ padding: 10 }}>{p.guestName}</td>
                  <td style={{ padding: 10 }}><strong>{p.roomNumber}</strong></td>
                  <td style={{ padding: 10 }}>{p.paymentMethod}</td>
                  <td style={{ padding: 10 }}><strong>${p.amount}</strong></td>
                  <td style={{ padding: 10 }}>{p.paymentDate?.replace("T", " ").slice(0, 16)}</td>
                  <td style={{ padding: 10 }}>{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "staff" && (
        <>
          <form
            onSubmit={handleCreateStaff}
            className="dash-panel"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: 10,
            }}
          >
            <input required placeholder="Full Name" value={newStaff.fullName} onChange={(e) => setNewStaff({ ...newStaff, fullName: e.target.value })} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "9px 12px" }} />
            <input required placeholder="Username" value={newStaff.username} onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "9px 12px" }} />
            <input type="email" required placeholder="Email" value={newStaff.email} onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "9px 12px" }} />
            <input required placeholder="Phone (e.g. 012 345 678)" value={newStaff.phone} onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "9px 12px" }} />
            <input required placeholder="Position / Desk" value={newStaff.position} onChange={(e) => setNewStaff({ ...newStaff, position: e.target.value })} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "9px 12px" }} />
            <select value={newStaff.role} onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "9px 12px" }}>
              <option value="RECEPTIONIST">RECEPTIONIST (Staff)</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <input type="password" required placeholder="Password" value={newStaff.password} onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })} style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "9px 12px" }} />
            <button className="button primary" type="submit">Add Staff</button>
          </form>

          <div className="dash-panel">
            <h3 style={{ marginBottom: 12 }}>Cashier Center Staff Roster ({staffList.length})</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
              {staffList.map((s) => (
                <div key={s.staffId} style={{ border: "1px solid var(--line)", borderRadius: 12, padding: 14, background: "#f9faf6" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <strong>{s.fullName}</strong>
                    <span style={{ fontSize: 11, fontWeight: 700, color: s.isActive ? "var(--green)" : "#a33" }}>
                      {s.isActive ? "ACTIVE" : "SUSPENDED"}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--green)", fontWeight: 600, marginTop: 4 }}>{s.position}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{s.email}</div>
                  <div style={{ fontSize: 12, color: "#2b3f33", fontWeight: 600, marginTop: 2 }}>📞 {s.phone || "No phone"}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="dash-panel" style={{ overflowX: "auto" }}>
            <h3 style={{ marginBottom: 12 }}>Staff &amp; Admin Accounts ({staffUsers.length})</h3>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                  <th style={{ padding: 10 }}>ID</th>
                  <th style={{ padding: 10 }}>Full Name</th>
                  <th style={{ padding: 10 }}>Username</th>
                  <th style={{ padding: 10 }}>Email</th>
                  <th style={{ padding: 10 }}>Phone</th>
                  <th style={{ padding: 10 }}>ACL Role</th>
                  <th style={{ padding: 10 }}>Status</th>
                  <th style={{ padding: 10 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {staffUsers.map((u) => (
                  <tr key={u.userId} style={{ borderBottom: "1px solid var(--line)" }}>
                    <td style={{ padding: 10 }}>#{u.userId}</td>
                    <td style={{ padding: 10 }}><strong>{u.fullName || u.username}</strong></td>
                    <td style={{ padding: 10 }}>{u.username}</td>
                    <td style={{ padding: 10 }}>{u.email}</td>
                    <td style={{ padding: 10 }}>{u.phone || "—"}</td>
                    <td style={{ padding: 10 }}>
                      <select value={u.role} onChange={(e) => handleRoleChange(u.userId, e.target.value)}>
                        <option value="RECEPTIONIST">RECEPTIONIST</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="GUEST">GUEST</option>
                      </select>
                    </td>
                    <td style={{ padding: 10 }}>{u.isActive ? "ACTIVE" : "DISABLED"}</td>
                    <td style={{ padding: 10, display: "flex", gap: 6 }}>
                      <button className="button secondary" onClick={() => handleToggleUser(u.userId)}>
                        {u.isActive ? "Disable" : "Enable"}
                      </button>
                      <button
                        className="button secondary"
                        disabled={u.username === "admin"}
                        onClick={() => handleDeleteUser(u.userId, u.username)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "users" && (
        <div className="dash-panel" style={{ overflowX: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
            <h3>Guest Users ({filteredGuests.length} of {guestUsers.length})</h3>
            <input
              placeholder="Search name, email, or phone..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "8px 12px", fontSize: 13, minWidth: 230 }}
            />
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                <th style={{ padding: 10 }}>ID</th>
                <th style={{ padding: 10 }}>Full Name</th>
                <th style={{ padding: 10 }}>Username</th>
                <th style={{ padding: 10 }}>Email</th>
                <th style={{ padding: 10 }}>Phone Number</th>
                <th style={{ padding: 10 }}>Role</th>
                <th style={{ padding: 10 }}>Status</th>
                <th style={{ padding: 10 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredGuests.map((u) => (
                <tr key={u.userId} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td style={{ padding: 10 }}>#{u.userId}</td>
                  <td style={{ padding: 10 }}><strong>{u.fullName || u.username}</strong></td>
                  <td style={{ padding: 10 }}>{u.username}</td>
                  <td style={{ padding: 10 }}>{u.email}</td>
                  <td style={{ padding: 10 }}>{u.phone || "—"}</td>
                  <td style={{ padding: 10 }}>
                    <select value={u.role} onChange={(e) => handleRoleChange(u.userId, e.target.value)}>
                      <option value="GUEST">GUEST</option>
                      <option value="RECEPTIONIST">RECEPTIONIST</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td style={{ padding: 10 }}>{u.isActive ? "ACTIVE" : "DISABLED"}</td>
                  <td style={{ padding: 10, display: "flex", gap: 6 }}>
                    <button className="button secondary" onClick={() => handleToggleUser(u.userId)}>
                      {u.isActive ? "Disable" : "Enable"}
                    </button>
                    <button
                      className="button secondary"
                      onClick={() => handleDeleteUser(u.userId, u.username)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "audit" && (
        <div className="dash-panel" style={{ overflowX: "auto" }}>
          <h3 style={{ marginBottom: 12 }}>SQL Server Audit Log</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--line)" }}>
                <th style={{ padding: 10 }}>ID</th>
                <th style={{ padding: 10 }}>Table</th>
                <th style={{ padding: 10 }}>Action</th>
                <th style={{ padding: 10 }}>Record ID</th>
                <th style={{ padding: 10 }}>Changed By</th>
                <th style={{ padding: 10 }}>Time</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.auditId} style={{ borderBottom: "1px solid var(--line)" }}>
                  <td style={{ padding: 10 }}>#{log.auditId}</td>
                  <td style={{ padding: 10 }}>{log.tableName}</td>
                  <td style={{ padding: 10 }}>{log.actionType}</td>
                  <td style={{ padding: 10 }}>{log.recordId}</td>
                  <td style={{ padding: 10 }}>{log.changedBy}</td>
                  <td style={{ padding: 10 }}>{log.changedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
