import React, { useState } from "react";
import { Search, Ban, UserCheck, Edit2, Coins, ArrowRightLeft, User, ShieldAlert, Sparkles, RefreshCw, X, Shield, Users } from "lucide-react";

interface AdminUserManagementProps {
  usersList: any[];
  addToast: (msg: string, type: "success" | "error" | "info") => void;
  onRefresh: () => void;
}

export default function AdminUserManagement({ usersList, addToast, onRefresh }: AdminUserManagementProps) {
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  // Detail panel states
  const [userDetailLoading, setUserDetailLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<any | null>(null);
  const [userTransactions, setUserTransactions] = useState<any[]>([]);
  const [userReferrals, setUserReferrals] = useState<any[]>([]);

  // Editing forms states
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editStatus, setEditStatus] = useState("active"); // active, banned, suspended

  // Adjustment states
  const [adjustCoins, setAdjustCoins] = useState("");
  const [adjustDescription, setAdjustDescription] = useState("");
  const [adjusting, setAdjusting] = useState(false);

  const getAuthHeaders = async () => {
    const user = (window as any).firebaseUser || null;
    if (!user) return {};
    const token = await user.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  // Load detailed user record, transactions, and referrals
  const loadUserDetails = async (userRecord: any) => {
    setUserDetailLoading(true);
    setSelectedUser(userRecord);
    setEditMode(false);
    setUserDetails(null);
    setUserTransactions([]);
    setUserReferrals([]);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/users/${userRecord.id}/details`, { headers });
      const data = await res.json();
      if (res.ok) {
        setUserDetails(data.user);
        setUserTransactions(data.transactions || []);
        setUserReferrals(data.referrals || []);
        
        // Prep edit fields
        setEditName(data.user.name || "");
        setEditEmail(data.user.email || "");
        setEditRole(data.user.role || "user");
        setEditStatus(data.user.isBanned ? "banned" : "active");
      } else {
        addToast("Failed to load comprehensive user metrics.", "error");
      }
    } catch (e: any) {
      addToast(e.message, "error");
    } finally {
      setUserDetailLoading(false);
    }
  };

  // Submit profile details update
  const handleUpdateDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/users/${selectedUser.id}/update`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: editName,
          email: editEmail,
          role: editRole,
          status: editStatus,
        }),
      });

      if (res.ok) {
        addToast("User credentials updated successfully!", "success");
        setEditMode(false);
        onRefresh();
        // Reload details
        loadUserDetails(selectedUser);
      } else {
        addToast("Profile update failed.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  // Adjust coins (positive or negative)
  const handleAdjustCoins = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setAdjusting(true);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/users/${selectedUser.id}/balance`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          coins: adjustCoins,
          description: adjustDescription,
        }),
      });

      if (res.ok) {
        addToast("Wallet balance adjusted successfully!", "success");
        setAdjustCoins("");
        setAdjustDescription("");
        onRefresh();
        loadUserDetails(selectedUser);
      } else {
        addToast("Adjustment operation rejected.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    } finally {
      setAdjusting(false);
    }
  };

  const handleToggleBan = async (userRecord: any, shouldBan: boolean) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/users/${userRecord.id}/ban`, {
        method: "POST",
        headers,
        body: JSON.stringify({ isBanned: shouldBan }),
      });

      if (res.ok) {
        addToast(`User account ${shouldBan ? "BANNED" : "ACTIVATED"}!`, "success");
        onRefresh();
        if (selectedUser && selectedUser.id === userRecord.id) {
          loadUserDetails(userRecord);
        }
      } else {
        addToast("Ban toggling failed.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  // Filtering users
  const filteredUsers = usersList.filter((u) => {
    const matchesSearch =
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.name && u.name.toLowerCase().includes(userSearch.toLowerCase()));

    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "banned" && u.isBanned) ||
      (statusFilter === "active" && !u.isBanned);

    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* List Column */}
      <div className="lg:col-span-2 space-y-4">
        {/* Search and Filters */}
        <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by name, email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full bg-slate-950 border border-white/5 rounded-xl py-2 pl-9 pr-4 text-xs text-white focus:outline-none focus:ring-1 focus:ring-purple-500 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div>
              <label className="block text-slate-500 mb-1 font-semibold uppercase">Role</label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full bg-slate-950 border border-white/5 rounded-lg py-1.5 px-2 text-slate-300 font-medium"
              >
                <option value="all">All Roles</option>
                <option value="user">User Only</option>
                <option value="moderator">Moderator</option>
                <option value="admin">Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-500 mb-1 font-semibold uppercase">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-slate-950 border border-white/5 rounded-lg py-1.5 px-2 text-slate-300 font-medium"
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="banned">Banned/Suspended</option>
              </select>
            </div>
          </div>
        </div>

        {/* List of members */}
        <div className="bg-slate-900/20 border border-white/5 rounded-2xl p-3 max-h-[500px] overflow-y-auto space-y-2 pr-1.5 shadow-inner">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No matching accounts found.
            </div>
          ) : (
            filteredUsers.map((u) => (
              <div
                key={u.id}
                onClick={() => loadUserDetails(u)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex justify-between items-center text-xs ${
                  selectedUser && selectedUser.id === u.id
                    ? "bg-purple-900/20 border-purple-500/30 shadow-md"
                    : "bg-slate-950/40 border-white/5 hover:border-white/10"
                }`}
              >
                <div className="space-y-1.5 truncate pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-white truncate max-w-[120px]">{u.name || "No name"}</span>
                    {u.role !== "user" && (
                      <span className="text-[8px] bg-purple-950/40 border border-purple-500/20 text-purple-400 font-semibold px-1.5 py-0.5 rounded uppercase font-mono">
                        {u.role.replace("_", " ")}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 truncate font-mono">{u.email}</p>
                </div>
                <div className="text-right font-mono shrink-0">
                  <div className="text-yellow-400 font-bold">{u.balance} c</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">
                    {u.isBanned ? (
                      <span className="text-red-500 font-semibold">Banned</span>
                    ) : (
                      <span className="text-emerald-500">Active</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Details & Actions Pane */}
      <div className="lg:col-span-3">
        {!selectedUser ? (
          <div className="bg-slate-900/20 border border-white/5 border-dashed rounded-2xl p-12 text-center h-full flex flex-col items-center justify-center space-y-4 shadow-sm">
            <div className="w-12 h-12 bg-purple-500/5 rounded-2xl flex items-center justify-center border border-purple-500/10 text-purple-400 animate-pulse">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Member Metrics Panel</h4>
              <p className="text-[11px] text-slate-500 max-w-xs mt-1">Select an account from the left pane to edit permissions, adjust ledger and review invitations.</p>
            </div>
          </div>
        ) : userDetailLoading ? (
          <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-12 text-center h-full flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="w-6 h-6 text-purple-400 animate-spin" />
            <p className="text-xs text-slate-400">Loading comprehensive ledger details...</p>
          </div>
        ) : !userDetails ? (
          <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-8 text-center text-xs text-slate-500">
            Failed to load member profile details.
          </div>
        ) : (
          <div className="space-y-4">
            {/* User card header */}
            <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 flex flex-col sm:flex-row justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-600/10 border border-purple-500/20 rounded-xl flex items-center justify-center text-purple-400 font-bold text-lg">
                  {(userDetails.name || userDetails.email)[0].toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-white">{userDetails.name || "No name"}</h3>
                    <span className="text-[9px] bg-slate-950/60 border border-white/5 text-slate-400 font-semibold px-2 py-0.5 rounded uppercase font-mono">
                      {userDetails.role.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{userDetails.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setEditMode(!editMode)}
                  className="flex items-center gap-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-1.5 px-3 rounded-xl transition-all border border-white/5 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  {editMode ? "Close Editor" : "Edit Profile"}
                </button>

                <button
                  onClick={() => handleToggleBan(userDetails, !userDetails.isBanned)}
                  className={`flex items-center gap-1 text-[11px] font-semibold py-1.5 px-3 rounded-xl transition-all border cursor-pointer ${
                    userDetails.isBanned
                      ? "bg-emerald-950/20 border-emerald-500/10 text-emerald-400"
                      : "bg-red-950/20 border-red-500/10 text-red-400"
                  }`}
                >
                  <Ban className="w-3.5 h-3.5" />
                  {userDetails.isBanned ? "Activate Account" : "Ban User"}
                </button>
              </div>
            </div>

            {/* Profile editing form */}
            {editMode && (
              <form onSubmit={handleUpdateDetails} className="bg-purple-950/10 border border-purple-500/15 p-5 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Update Member Profile Details
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Display Name</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Administrative Privilege Role</label>
                    <select
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
                    >
                      <option value="user">User</option>
                      <option value="moderator">Moderator</option>
                      <option value="admin">Admin</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Security Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
                    >
                      <option value="active">Active (Verified)</option>
                      <option value="banned">Banned (Restricted)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="py-2 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2 px-5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md shadow-purple-600/10"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}

            {/* Quick Balance Adjustment Form */}
            <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-yellow-400" /> Wallet Balance Adjustment
              </h4>

              <form onSubmit={handleAdjustCoins} className="flex flex-col sm:flex-row gap-3 text-xs">
                <div className="flex-1">
                  <input
                    type="number"
                    required
                    placeholder="Coins (e.g. 500 or -300)"
                    value={adjustCoins}
                    onChange={(e) => setAdjustCoins(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
                <div className="flex-[2]">
                  <input
                    type="text"
                    required
                    placeholder="Reason (e.g. compensation, correction)"
                    value={adjustDescription}
                    onChange={(e) => setAdjustDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-xl p-2.5 text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={adjusting}
                  className="bg-yellow-500/10 hover:bg-yellow-500 text-yellow-400 hover:text-slate-950 font-bold px-5 py-2.5 rounded-xl transition-all border border-yellow-500/15 shrink-0 cursor-pointer"
                >
                  {adjusting ? "Applying..." : "Apply Ledger"}
                </button>
              </form>
            </div>

            {/* Sub Tabs: Transaction History & Invitation History */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Transactions Ledger */}
              <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4.5 space-y-3.5">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <ArrowRightLeft className="w-4 h-4 text-purple-400" /> Transaction Ledger
                  </h4>
                  <p className="text-[10px] text-slate-500">Record of recent transactions under this wallet.</p>
                </div>

                <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                  {userTransactions.length === 0 ? (
                    <div className="text-center py-6 text-[10px] text-slate-500">
                      No transactions recorded.
                    </div>
                  ) : (
                    userTransactions.map((tx) => (
                      <div key={tx.id} className="p-2 bg-slate-950/20 border border-white/5 rounded-xl flex justify-between items-center text-[10px]">
                        <div className="truncate pr-2">
                          <h6 className="font-semibold text-white truncate max-w-[120px]">{tx.description}</h6>
                          <span className="text-[9px] font-mono text-slate-500">{new Date(tx.createdAt).toLocaleDateString()}</span>
                        </div>
                        <span className={`font-mono font-bold shrink-0 ${tx.amount > 0 ? "text-emerald-400" : "text-red-400"}`}>
                          {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Referrals History */}
              <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4.5 space-y-3.5">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-pink-400" /> Invitations Joined
                  </h4>
                  <p className="text-[10px] text-slate-500">Users who registered using this member's code.</p>
                </div>

                <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                  {userReferrals.length === 0 ? (
                    <div className="text-center py-6 text-[10px] text-slate-500">
                      No members invited yet.
                    </div>
                  ) : (
                    userReferrals.map((ref) => (
                      <div key={ref.id} className="p-2 bg-slate-950/20 border border-white/5 rounded-xl flex justify-between items-center text-[10px]">
                        <div className="truncate pr-2">
                          <h6 className="font-semibold text-white truncate max-w-[120px]">{ref.referredName || "No Name"}</h6>
                          <span className="text-[9px] font-mono text-slate-500">{ref.referredEmail}</span>
                        </div>
                        <span className="font-mono text-pink-400 font-bold shrink-0">
                          +{ref.coinsEarned} c
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
