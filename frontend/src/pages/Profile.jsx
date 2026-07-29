import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { User, ClipboardList, Pencil, KeyRound, Trash2, ShoppingBag, Wallet } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function fmtRs(n) {
  return `Rs. ${Math.round(Number(n || 0)).toLocaleString()}`;
}

export default function Profile() {
  const { user: ctxUser, logout, refresh } = useAuth();
  const navigate = useNavigate();

  const [user, setUser] = useState(ctxUser);
  const [loading, setLoading] = useState(!ctxUser);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ fullname: "", phone: "", address: "" });
  const [editErr, setEditErr] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const [editMsg, setEditMsg] = useState("");

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [pwErr, setPwErr] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteErr, setDeleteErr] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/auth/me");
        const u = res.data?.user || res.data;
        setUser(u);
        setEditForm({ fullname: u?.fullname || "", phone: u?.phone || "", address: u?.address || "" });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const { data } = await api.get("/orders/mine");
        setOrders(data?.orders || []);
      } finally {
        setOrdersLoading(false);
      }
    };
    loadOrders();
  }, []);

  const stats = useMemo(() => {
    const totalSpent = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    return { totalOrders: orders.length, totalSpent };
  }, [orders]);

  const initial = (user?.fullname || user?.email || "U").trim().charAt(0).toUpperCase();

  const startEdit = () => {
    setEditForm({ fullname: user?.fullname || "", phone: user?.phone || "", address: user?.address || "" });
    setEditMsg("");
    setEditErr("");
    setEditing(true);
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    setEditErr("");
    setEditSaving(true);
    try {
      const { data } = await api.patch("/auth/me", editForm);
      setUser((prev) => ({ ...prev, ...data.user }));
      setEditing(false);
      setEditMsg("Profile updated.");
      if (refresh) await refresh();
    } catch (e2) {
      setEditErr(e2?.response?.data?.message || "Failed to update profile");
    } finally {
      setEditSaving(false);
    }
  };

  const submitPasswordChange = async (e) => {
    e.preventDefault();
    setPwErr("");
    setPwMsg("");
    setPwSaving(true);
    try {
      await api.patch("/auth/me/password", pwForm);
      setPwMsg("Password updated successfully.");
      setPwForm({ currentPassword: "", newPassword: "" });
      setShowPasswordForm(false);
    } catch (e2) {
      setPwErr(e2?.response?.data?.message || "Failed to update password");
    } finally {
      setPwSaving(false);
    }
  };

  const confirmDelete = async (e) => {
    e.preventDefault();
    setDeleteErr("");
    setDeleting(true);
    try {
      await api.delete("/auth/me", { data: { password: deletePassword } });
      logout();
      navigate("/");
    } catch (e2) {
      setDeleteErr(e2?.response?.data?.message || "Failed to delete account");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page bg-canvas">
      <main className="container pagepad">
        <h2 className="mb-6 text-2xl font-extrabold text-stone-900">Profile</h2>

        {loading ? (
          <div className="muted">Loading...</div>
        ) : (
          <div className="max-w-xl space-y-5">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-brand-50 text-2xl font-extrabold text-brand">
                {user ? initial : <User size={26} />}
              </div>
              <div>
                <div className="text-lg font-extrabold text-stone-900">
                  {user?.fullname || "Guest"}
                </div>
                <div className="text-sm font-medium text-muted">{user?.email}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-card border border-border bg-white p-4 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted">
                  <ShoppingBag size={14} /> Total orders
                </div>
                <p className="mt-1 text-xl font-extrabold text-stone-900">
                  {ordersLoading ? "…" : stats.totalOrders}
                </p>
              </div>
              <div className="rounded-card border border-border bg-white p-4 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted">
                  <Wallet size={14} /> Total spent
                </div>
                <p className="mt-1 text-xl font-extrabold text-stone-900">
                  {ordersLoading ? "…" : fmtRs(stats.totalSpent)}
                </p>
              </div>
            </div>

            <div className="rounded-card border border-border bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-bold text-stone-900">Account details</h3>
                {!editing ? (
                  <button
                    type="button"
                    onClick={startEdit}
                    className="flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                  >
                    <Pencil size={14} /> Edit
                  </button>
                ) : null}
              </div>

              {editMsg ? <p className="mb-3 text-sm font-semibold text-success">{editMsg}</p> : null}

              {editing ? (
                <form onSubmit={saveEdit} className="space-y-3">
                  {editErr ? <div className="authError">{editErr}</div> : null}
                  <label className="field">
                    <span className="field__label">Full name</span>
                    <input
                      value={editForm.fullname}
                      onChange={(e) => setEditForm((p) => ({ ...p, fullname: e.target.value }))}
                      className="field__input"
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">Phone</span>
                    <input
                      value={editForm.phone}
                      onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="98xxxxxxxx"
                      className="field__input"
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">Address</span>
                    <input
                      value={editForm.address}
                      onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))}
                      placeholder="Area, street, landmark"
                      className="field__input"
                    />
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={editSaving}
                      className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
                    >
                      {editSaving ? "Saving..." : "Save changes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-stone-600 transition hover:bg-canvas"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="profileCard">
                  <div className="profileRow">
                    <div className="profileLabel">Full name</div>
                    <div className="profileVal">{user?.fullname || "-"}</div>
                  </div>
                  <div className="profileRow">
                    <div className="profileLabel">Email</div>
                    <div className="profileVal">{user?.email || "-"}</div>
                  </div>
                  <div className="profileRow">
                    <div className="profileLabel">Phone</div>
                    <div className="profileVal">{user?.phone || "Not set"}</div>
                  </div>
                  <div className="profileRow">
                    <div className="profileLabel">Address</div>
                    <div className="profileVal">{user?.address || "Not set"}</div>
                  </div>
                  <div className="profileRow">
                    <div className="profileLabel">Role</div>
                    <div className="profileVal capitalize">{user?.role || "user"}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-card border border-border bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                  <KeyRound size={16} /> Password
                </h3>
                {!showPasswordForm ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordForm(true);
                      setPwMsg("");
                      setPwErr("");
                    }}
                    className="text-sm font-semibold text-brand hover:underline"
                  >
                    Change password
                  </button>
                ) : null}
              </div>

              {pwMsg ? <p className="mb-3 text-sm font-semibold text-success">{pwMsg}</p> : null}

              {showPasswordForm ? (
                <form onSubmit={submitPasswordChange} className="space-y-3">
                  {pwErr ? <div className="authError">{pwErr}</div> : null}
                  <label className="field">
                    <span className="field__label">Current password</span>
                    <input
                      type="password"
                      required
                      value={pwForm.currentPassword}
                      onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
                      className="field__input"
                    />
                  </label>
                  <label className="field">
                    <span className="field__label">New password</span>
                    <input
                      type="password"
                      required
                      value={pwForm.newPassword}
                      onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
                      placeholder="At least 8 characters, with a letter and a number"
                      className="field__input"
                    />
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={pwSaving}
                      className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
                    >
                      {pwSaving ? "Updating..." : "Update password"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPasswordForm(false)}
                      className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-stone-600 transition hover:bg-canvas"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-sm text-muted">Keep your account secure with a strong password.</p>
              )}
            </div>

            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-brand transition hover:bg-brand-600"
            >
              <ClipboardList size={16} />
              View my orders
            </Link>

            <div className="rounded-card border border-red-200 bg-red-50/40 p-5">
              <h3 className="mb-1 flex items-center gap-2 text-base font-bold text-danger">
                <Trash2 size={16} /> Delete account
              </h3>
              <p className="mb-3 text-sm text-stone-600">
                Permanently delete your account and order history. This cannot be undone.
              </p>

              {!showDelete ? (
                <button
                  type="button"
                  onClick={() => setShowDelete(true)}
                  className="rounded-xl border border-red-300 px-4 py-2 text-sm font-semibold text-danger transition hover:bg-red-50"
                >
                  Delete my account
                </button>
              ) : (
                <form onSubmit={confirmDelete} className="space-y-3">
                  {deleteErr ? <div className="authError">{deleteErr}</div> : null}
                  <label className="field">
                    <span className="field__label">Confirm your password</span>
                    <input
                      type="password"
                      required
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      className="field__input"
                    />
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={deleting}
                      className="rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                    >
                      {deleting ? "Deleting..." : "Permanently delete"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDelete(false);
                        setDeletePassword("");
                        setDeleteErr("");
                      }}
                      className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-stone-600 transition hover:bg-canvas"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
