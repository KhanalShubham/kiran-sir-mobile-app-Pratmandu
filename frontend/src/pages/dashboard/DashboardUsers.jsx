import { useEffect, useState } from "react";
import { ShieldCheck, ShieldOff, Trash2 } from "lucide-react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function DashboardUsers() {
  const { user: me } = useAuth() || {};
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    try {
      const { data } = await api.get("/auth/users");
      setUsers(data.users || []);
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleRole = async (u) => {
    const nextRole = u.role === "admin" ? "user" : "admin";
    setErr("");
    setBusyId(u._id);
    try {
      await api.patch(`/auth/users/${u._id}/role`, { role: nextRole });
      setUsers((prev) => prev.map((x) => (x._id === u._id ? { ...x, role: nextRole } : x)));
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to update role");
    } finally {
      setBusyId(null);
    }
  };

  const removeUser = async (u) => {
    if (!window.confirm(`Delete ${u.fullname}? This cannot be undone.`)) return;
    setErr("");
    setBusyId(u._id);
    try {
      await api.delete(`/auth/users/${u._id}`);
      setUsers((prev) => prev.filter((x) => x._id !== u._id));
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to delete user");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-stone-900">Users</h1>

      {err ? <div className="text-sm font-semibold text-danger">{err}</div> : null}

      <div className="rounded-card border border-border bg-white shadow-sm">
        {loading ? (
          <div className="p-5 text-sm text-muted">Loading users...</div>
        ) : !users.length ? (
          <div className="p-5 text-sm text-muted">No users yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-bold uppercase text-muted">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = u._id === me?.id || u._id === me?._id;
                  return (
                    <tr key={u._id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3 font-semibold text-stone-800">{u.fullname}</td>
                      <td className="px-4 py-3 text-muted">{u.email}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
                            u.role === "admin" ? "bg-admin-50 text-admin" : "bg-canvas text-stone-700"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        {isSelf ? (
                          <span className="text-xs font-medium text-muted">You</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busyId === u._id}
                              onClick={() => toggleRole(u)}
                              className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-canvas disabled:opacity-50"
                              title={u.role === "admin" ? "Demote to user" : "Promote to admin"}
                            >
                              {u.role === "admin" ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
                              {u.role === "admin" ? "Demote" : "Promote"}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === u._id}
                              onClick={() => removeUser(u)}
                              className="flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-danger transition hover:bg-red-50 disabled:opacity-50"
                              title="Delete user"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
