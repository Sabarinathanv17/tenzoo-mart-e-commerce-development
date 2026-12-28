import { useEffect, useState, type FormEvent } from "react";
import { useStore } from "../store/useStore";
import { FiRefreshCw, FiUserPlus, FiTruck } from "react-icons/fi";
import { toast } from "react-hot-toast";

interface DeliveryBoy {
  id: number;
  name: string;
  email: string;
  password?: string;
  phone: string;
  aadhar: string;
  licence: string;
  bike: string;
  bikeNumber: string;
}

const API_BASE = "http://127.0.0.1:8000/api/auth";

const emptyForm: DeliveryBoy = {
  id: 0,
  name: "",
  email: "",
  password: "",
  phone: "",
  aadhar: "",
  licence: "",
  bike: "",
  bikeNumber: "",
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('access') || localStorage.getItem('tenzoo_api_token');
  if (!token) {
    console.warn('No auth token found in localStorage. Available keys:', Object.keys(localStorage));
  }
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const fetchWithAuthRetry = async (url: string, options: RequestInit = {}) => {
  const buildHeaders = () => {
    const token = localStorage.getItem('access') || localStorage.getItem('tenzoo_api_token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    };
  };

  let response = await fetch(url, { ...options, headers: buildHeaders() });

  if (response.status === 401 || response.status === 403) {
    const refreshToken = localStorage.getItem('refresh') || localStorage.getItem('tenzoo_refresh_token');
    if (refreshToken) {
      const refreshResponse = await fetch('http://127.0.0.1:8000/api/auth/refresh/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken }),
      });

      if (refreshResponse.ok) {
        const refreshData = await refreshResponse.json();
        if (refreshData.access) {
          localStorage.setItem('access', refreshData.access);
          localStorage.setItem('tenzoo_api_token', refreshData.access);
          response = await fetch(url, {
            ...options,
            headers: {
              ...buildHeaders(),
              Authorization: `Bearer ${refreshData.access}`,
            },
          });
        }
      }
    }
  }

  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem('access');
    localStorage.removeItem('tenzoo_api_token');
    localStorage.removeItem('refresh');
    localStorage.removeItem('tenzoo_refresh_token');
    throw new Error('Your session expired. Please login again.');
  }

  return response;
};

const normalizeBoy = (raw: any): DeliveryBoy => ({
  id: raw.id,
  name: raw.username || raw.name || "",
  email: raw.email || "",
  phone: raw.phone || "",
  aadhar: raw.aadhar || "",
  licence: raw.licence || "",
  bike: raw.bike || "",
  bikeNumber: raw.bike_number || "",
});

interface DeliveryBoyRegisterPageProps {
  setPage: (page: string) => void;
}

export default function DeliveryBoyRegisterPage({ setPage }: DeliveryBoyRegisterPageProps) {
  const { currentUser } = useStore();
  const [deliveryBoys, setDeliveryBoys] = useState<DeliveryBoy[]>([]);
  const [form, setForm] = useState<DeliveryBoy>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const isAdmin = currentUser?.role === "admin";

  const loadDeliveryBoys = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/delivery-boys/`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) throw new Error("Unable to load delivery boys.");

      const data = await response.json();
      setDeliveryBoys(Array.isArray(data) ? data.map(normalizeBoy) : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load delivery boys.");
    } finally {
      setLoading(false);
    }
  };

  const handleManualRefresh = async () => {
    await loadDeliveryBoys();
    toast.success('Delivery fleet refreshed!');
  };

  useEffect(() => {
    if (isAdmin) {
      void loadDeliveryBoys();
    }
  }, [isAdmin]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setError("Only admins can manage delivery boys.");
      return;
    }
    if (!form.name.trim() || !form.phone.trim()) return;

    setError("");
    try {
      const payload: Record<string, string> = {
        username: form.name,
        email: form.email,
        phone: form.phone,
        address: "",
        aadhar: form.aadhar,
        licence: form.licence,
        bike: form.bike,
        bike_number: form.bikeNumber,
      };

      if (!editingId && form.password) {
        payload.password = form.password;
      }

      const url = editingId ? `${API_BASE}/delivery-boys/${editingId}/` : `${API_BASE}/delivery-boys/`;
      const method = editingId ? "PATCH" : "POST";
      const response = await fetchWithAuthRetry(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const serverError = await response.text();
        throw new Error(serverError || "Unable to save delivery boy.");
      }

      const saved = await response.json();
      if (editingId) {
        setDeliveryBoys((prev) => prev.map((boy) => (boy.id === editingId ? normalizeBoy(saved) : boy)));
      } else {
        setDeliveryBoys((prev) => [normalizeBoy(saved), ...prev]);
      }
      resetForm();
      await loadDeliveryBoys();
      toast.success('Delivery partner saved successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save delivery boy.");
    }
  };

  const handleEdit = (boy: DeliveryBoy) => {
    setForm({ ...boy, password: "" });
    setEditingId(boy.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!isAdmin) {
      setError("Only admins can manage delivery boys.");
      return;
    }

    try {
      const response = await fetchWithAuthRetry(`${API_BASE}/delivery-boys/${id}/`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Unable to delete delivery boy.");
      setDeliveryBoys((prev) => prev.filter((boy) => boy.id !== id));
      if (editingId === id) resetForm();
      toast.success('Delivery boy removed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete delivery boy.");
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8 text-gray-800">
        <div className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-sm border">
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="mt-3 text-gray-600">You must be logged in as an admin to manage delivery boys.</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8 text-gray-800">
        <div className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-sm border">
          <h2 className="text-2xl font-bold">Admin Access Required</h2>
          <p className="mt-3 text-gray-600">Only store administrators can manage delivery boys.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 text-gray-800">
      <div className="mx-auto max-w-6xl rounded-3xl bg-white p-6 sm:p-8 shadow-xs border border-gray-200">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2">
              <FiTruck className="text-emerald-600" /> Delivery Fleet Partners
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Manage express delivery personnel, vehicles, and contact details.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleManualRefresh}
              disabled={loading}
              className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer"
            >
              <FiRefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-600' : ''}`} />
              <span>Refresh Fleet</span>
            </button>
            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FiUserPlus /> Add Delivery Partner
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </div>
        )}

        {showForm && (
          <form onSubmit={handleSubmit} className="mb-6 rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div className="mb-4 grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  placeholder="Enter name"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  placeholder="Enter email"
                  required
                />
              </div>
              {!editingId && (
                <div>
                  <label className="mb-1 block text-sm font-medium">Password</label>
                  <input
                    type="password"
                    value={form.password || ""}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
                    placeholder="Enter password"
                    required
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-sm font-medium">Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  placeholder="Enter phone"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Aadhar</label>
                <input
                  value={form.aadhar}
                  onChange={(e) => setForm({ ...form, aadhar: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  placeholder="Enter aadhar"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Licence</label>
                <input
                  value={form.licence}
                  onChange={(e) => setForm({ ...form, licence: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  placeholder="Enter licence"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Bike</label>
                <input
                  value={form.bike}
                  onChange={(e) => setForm({ ...form, bike: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  placeholder="Enter bike model"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Bike Number</label>
                <input
                  value={form.bikeNumber}
                  onChange={(e) => setForm({ ...form, bikeNumber: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  placeholder="Enter bike number"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700"
              >
                {editingId ? "Update Delivery Boy" : "Save Delivery Boy"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-gray-300 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="border-b border-gray-200 px-3 py-3">Name</th>
                <th className="border-b border-gray-200 px-3 py-3">Email</th>
                <th className="border-b border-gray-200 px-3 py-3">Phone</th>
                <th className="border-b border-gray-200 px-3 py-3">Aadhar</th>
                <th className="border-b border-gray-200 px-3 py-3">Licence</th>
                <th className="border-b border-gray-200 px-3 py-3">Bike</th>
                <th className="border-b border-gray-200 px-3 py-3">Bike Number</th>
                <th className="border-b border-gray-200 px-3 py-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-3 py-6 text-center text-gray-500">
                    Loading delivery boys...
                  </td>
                </tr>
              ) : deliveryBoys.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-3 py-6 text-center text-gray-500">
                    No delivery boys found.
                  </td>
                </tr>
              ) : (
                deliveryBoys.map((boy) => (
                  <tr key={boy.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-3 py-3">{boy.name}</td>
                    <td className="px-3 py-3">{boy.email}</td>
                    <td className="px-3 py-3">{boy.phone}</td>
                    <td className="px-3 py-3">{boy.aadhar}</td>
                    <td className="px-3 py-3">{boy.licence}</td>
                    <td className="px-3 py-3">{boy.bike}</td>
                    <td className="px-3 py-3">{boy.bikeNumber}</td>
                    <td className="px-3 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(boy)}
                          className="rounded-lg bg-blue-500 px-3 py-1.5 text-white hover:bg-blue-600"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => void handleDelete(boy.id)}
                          className="rounded-lg bg-red-500 px-3 py-1.5 text-white hover:bg-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}