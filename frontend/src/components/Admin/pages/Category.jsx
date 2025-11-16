import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function CategoryPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(false);

  const getToken = () => {
    try {
      return localStorage.getItem("token");
    } catch (err) {
      return null;
    }
  };

  const fetchCategories = async () => {
    setLoadingCategories(true);
    try {
      const res = await fetch(`/api/categories`);
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (_) {
        // if backend returned HTML (e.g. 404 page), show message
        toast.error("Unexpected response from server when loading categories");
        setCategories([]);
        return;
      }
      // allow either array or { categories: [] }
      const list = Array.isArray(data) ? data : data.categories || [];
      setCategories(list);
    } catch (err) {
      console.error("Failed to fetch categories", err);
      toast.error("Network error while loading categories");
      setCategories([]);
    } finally {
      setLoadingCategories(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }
    setLoading(true);
    try {
      const token = getToken();
      const res = await fetch(`/api/categories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
        }),
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (_) {
        data = { message: text };
      }

      // Some middleware returns { status: false, message: 'Token not found' } with 200
      if (data && data.status === false) {
        toast.error(data.message || "Authentication error");
        return;
      }

      if (!res.ok) {
        toast.error(data.message || "Failed to create category");
        return;
      }

      toast.success("Category created");
      // refresh list
      await fetchCategories();
      setName("");
      setDescription("");
    } catch (err) {
      console.error(err);
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (category) => {
    const id = category._id || category.id;
    if (!id) return;
    const token = getToken();
    if (!token) {
      toast.error("You must be logged in as admin to delete");
      return;
    }

    toast(
      (t) => (
        <div className="flex items-center gap-4">
          <div>
            <div className="font-medium">Delete category</div>
            <div className="text-sm text-slate-700">
              Are you sure you want to delete "{category.name}"?
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              className="bg-red-600 text-white px-3 py-1 rounded-md text-sm"
              onClick={async () => {
                try {
                  const res = await fetch(`/api/categories/${id}`, {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  const text = await res.text();
                  let data;
                  try {
                    data = JSON.parse(text);
                  } catch (_) {
                    data = { message: text };
                  }
                  if (!res.ok) {
                    toast.error(
                      data.message || `Delete failed (status ${res.status})`
                    );
                    console.error("Delete category failed", res.status, data);
                    return;
                  }
                  setCategories((s) => s.filter((x) => (x._id || x.id) !== id));
                  toast.success("Category deleted");
                } catch (err) {
                  console.error("Delete request failed", err);
                  toast.error("Network error");
                } finally {
                  toast.dismiss(t.id);
                }
              }}
            >
              Confirm
            </button>
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-3 py-1 rounded-md border border-white/20 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      ),
      { duration: Infinity }
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-2xl font-semibold text-slate-900">Categories</h3>
        <p className="text-sm text-slate-700">Add and manage item categories</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white/70 p-6 rounded-lg shadow-sm">
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-700 mb-2">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-white/20 bg-white/30 text-slate-900 focus:outline-none focus:ring-2 focus:ring-white/40"
                placeholder="e.g. Electronics"
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-sm text-slate-700 mb-2">
                Description (optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-white/20 bg-white/30 text-slate-900 focus:outline-none focus:ring-2 focus:ring-white/40"
                rows={4}
                placeholder="Short description shown to users"
                disabled={loading}
              />
            </div>
            <div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-md hover:opacity-95 disabled:opacity-60"
                disabled={loading}
              >
                {loading ? "Saving..." : "Create Category"}
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white/70 p-6 rounded-lg shadow-sm">
          <h4 className="text-lg font-medium text-slate-900 mb-4">
            Existing Categories
          </h4>
          <div className="space-y-3">
            {loadingCategories && (
              <div className="text-sm text-slate-700">Loading categories...</div>
            )}
            {!loadingCategories && categories.length === 0 && (
              <div className="text-sm text-slate-700">No categories yet.</div>
            )}
            {categories.map((c) => (
              <div
                key={c._id || c.id}
                className="flex items-center justify-between bg-white/20 rounded-md px-4 py-3 hover:bg-white/25 transition-colors"
              >
                <div>
                  <div className="font-medium text-slate-900">{c.name}</div>
                  {c.description && (
                    <div className="text-sm text-slate-700">{c.description}</div>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-sm text-slate-700">{c._id || c.id}</div>
                  <button
                    className="text-red-600 text-sm px-2 py-1 rounded hover:bg-red-50"
                    onClick={() => handleDelete(c)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
