import { useState, useEffect, useCallback } from "react";
import { Loader2, Search, AlertCircle } from "lucide-react";
import userService from "../services/userService";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format";

const AdminUsers = () => {
  const { user: currentAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const loadUsers = useCallback(async (searchTerm = "") => {
    setLoading(true);
    setError("");
    try {
      const { users: data } = await userService.listUsers({
        search: searchTerm.trim() || undefined,
        limit: 100,
      });
      setUsers(data || []);
    } catch (err) {
      setError(err.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (userId, nextRole) => {
    setBusyId(userId);
    setError("");
    try {
      await userService.updateUserRole(userId, nextRole);
      await loadUsers(search);
    } catch (err) {
      setError(err.message || "Failed to update role.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleStatus = async (target) => {
    setBusyId(target._id);
    setError("");
    try {
      await userService.updateUserStatus(target._id, !target.isActive);
      await loadUsers(search);
    } catch (err) {
      setError(err.message || "Failed to update user status.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-sm text-slate-400 mt-1">
            View registered accounts, assign roles, and activate or deactivate
            access.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadUsers(search);
          }}
          className="flex items-center bg-slate-900 border border-slate-700 px-3 py-2 rounded-xl w-full sm:w-72"
        >
          <Search size={16} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none ml-2 text-sm w-full"
          />
        </form>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200">
          <AlertCircle size={17} /> {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
          <Loader2 className="animate-spin" size={20} /> Loading users...
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950/60 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users.map((u) => {
                  const isSelf = u._id === currentAdmin?._id;
                  return (
                    <tr key={u._id} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3 font-medium">
                        {u.fullName}{" "}
                        {isSelf && (
                          <span className="text-xs text-sky-700">(You)</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-300">{u.email}</td>
                      <td className="px-4 py-3 text-slate-400">
                        {u.phone || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          disabled={busyId === u._id || isSelf}
                          value={u.role}
                          onChange={(e) =>
                            handleRoleChange(u._id, e.target.value)
                          }
                          className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs disabled:opacity-50"
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs ${
                            u.isActive
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              : "bg-red-500/15 text-red-300 border border-red-500/30"
                          }`}
                        >
                          {u.isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          disabled={busyId === u._id || isSelf}
                          onClick={() => handleToggleStatus(u)}
                          className={`px-3 py-1 rounded-lg text-xs font-medium transition disabled:opacity-40 ${
                            u.isActive
                              ? "bg-red-600/20 text-red-200 hover:bg-red-600/30"
                              : "bg-emerald-600/20 text-emerald-200 hover:bg-emerald-600/30"
                          }`}
                        >
                          {u.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
