import React, { useEffect, useMemo, useState } from "react";
import Header from "../components/HeaderComponent";
import ItemCard from "../components/ItemCard";
import { Search, Grid as GridIcon, List as ListIcon } from "lucide-react";
import { useLocation } from "react-router-dom";

export default function Browse() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState("grid"); // 'grid' or 'list'
  const [filters, setFilters] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;
  const location = useLocation();
  // compute overall price bounds from loaded items
  const overallMin = useMemo(() => {
    const prices = items.map((i) => Number(i.price || 0));
    return prices.length ? Math.min(...prices) : 0;
  }, [items]);
  const overallMax = useMemo(() => {
    const prices = items.map((i) => Number(i.price || 0));
    return prices.length ? Math.max(...prices) : 100;
  }, [items]);

  // Slider state for min/max price (two-thumb behavior using two overlapping range inputs)
  const [sliderMin, setSliderMin] = useState(overallMin);
  const [sliderMax, setSliderMax] = useState(overallMax);

  // derive unique category options robustly (category may be id string or object)
  const categoryOptions = useMemo(() => {
    const map = new Map();
    items.forEach((it) => {
      if (!it || it.category == null) return;
      // category can be a string id or an object
      if (typeof it.category === "string") {
        map.set(it.category, it.category);
      } else if (typeof it.category === "object") {
        const id = it.category._id || it.category.id || it.category.name;
        const label = it.category.name || it.category.label || id;
        if (id) map.set(id, label);
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [items]);

  // Keep filters in sync when sliders or items change
  useEffect(() => {
    // if filters already set use them, otherwise initialize from overall bounds
    const fmin = filters.minPrice ? Number(filters.minPrice) : overallMin;
    const fmax = filters.maxPrice ? Number(filters.maxPrice) : overallMax;
    setSliderMin(fmin);
    setSliderMax(fmax);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overallMin, overallMax]);

  const fetchItems = async (filters = {}) => {
    setLoading(true);
    try {
      // Build query params from filters
      const params = new URLSearchParams();
      if (filters.minPrice) params.append("minPrice", filters.minPrice);
      if (filters.maxPrice) params.append("maxPrice", filters.maxPrice);
      if (filters.category) params.append("category", filters.category);
      if (filters.location) params.append("location", filters.location);
      if (filters.availability && filters.availability !== "all")
        params.append("availability", filters.availability === "available");

      const url = `/api/items?${params.toString()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      if (Array.isArray(data)) setItems(data);
      else setItems([]);
    } catch (err) {
      // Fallback: use mock data if API is not available
      setItems([
        {
          _id: "1",
          name: "Mountain Bike",
          description: "A rugged mountain bike",
          price: 25,
          availability: true,
          images: [],
        },
        {
          _id: "2",
          name: "DSLR Camera",
          description: "High quality camera",
          price: 40,
          availability: false,
          images: [],
        },
        {
          _id: "3",
          name: "Sofa",
          description: "Comfortable 3-seater",
          price: 15,
          availability: true,
          images: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // if category provided in query params, set filter
    const params = new URLSearchParams(location.search);
    const cat = params.get("category");
    const initialFilters = {};
    if (cat) initialFilters.category = cat;
    // initialize filters and fetch
    setFilters((p) => ({ ...p, ...initialFilters }));
    fetchItems({ ...filters, ...initialFilters });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  const handleSearch = (newFilters) => {
    setFilters(newFilters);
    setFilterOpen(false);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({});
    setSearchTerm("");
    setSortBy("featured");
    setCurrentPage(1);
    // reset slider range to overall bounds
    setSliderMin(overallMin);
    setSliderMax(overallMax);
  };

  const filteredItems = useMemo(() => {
    const f = items.filter((it) => {
      const matchesSearch =
        !searchTerm ||
        (it.name && it.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (it.description &&
          it.description.toLowerCase().includes(searchTerm.toLowerCase()));

      const minP = filters.minPrice ? Number(filters.minPrice) : null;
      const maxP = filters.maxPrice ? Number(filters.maxPrice) : null;
      const matchesPrice =
        (minP === null || it.price >= minP) &&
        (maxP === null || it.price <= maxP);

      const matchesCategory = (() => {
        if (
          !filters.category ||
          filters.category === "" ||
          filters.category === "any"
        )
          return true;
        if (!it.category) return false;
        if (typeof it.category === "string")
          return it.category === filters.category;
        const catId = it.category._id || it.category.id || it.category.name;
        return String(catId) === String(filters.category);
      })();

      const matchesAvailability =
        !filters.availability ||
        filters.availability === "all" ||
        (filters.availability === "available"
          ? it.availability
          : !it.availability);

      return (
        matchesSearch && matchesPrice && matchesCategory && matchesAvailability
      );
    });

    // sort
    switch (sortBy) {
      case "price-low":
        f.sort((a, b) => (a.price || 0) - (b.price || 0));
        break;
      case "price-high":
        f.sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
      case "name":
        f.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        break;
      default:
        break;
    }

    return f;
  }, [items, searchTerm, filters, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredItems.length / itemsPerPage)
  );
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedItems = filteredItems.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <>
      {/* keep site header consistent with home page */}
      <Header />

      <div className="  min-h-screen text-white">
        <div className="max-w-7xl mx-auto p-8">
          <div className="mb-6">
            <div className="flex flex-col lg:flex-row gap-4 items-center justify-between mb-4">
              <div className="relative w-full lg:w-96">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-black" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search items..."
                  className="pl-10 w-full rounded bg-white focus:outline-none text-foreground placeholder-black px-3 py-2"
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center border border-gray-600 rounded">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 ${
                      viewMode === "grid"
                        ? "bg-primary hover:bg-secondary text-white"
                        : "text-black"
                    }`}
                  >
                    <GridIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 ${
                      viewMode === "list"
                        ? "bg-primary hover:bg-secondary text-white"
                        : "text-black"
                    }`}
                  >
                    <ListIcon className="h-4 w-4" />
                  </button>
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-primary  border border-gray-700 rounded px-3 py-2 text-sm"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name A-Z</option>
                </select>

                <button
                  onClick={() => setFilterOpen((s) => !s)}
                  className="px-4 py-2 bg-primary hover:bg-secondary text-primary-contrast rounded"
                >
                  Filter
                </button>
              </div>
            </div>

            {filterOpen && (
              <div className="bg-primary rounded-lg p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Category
                    </label>
                    <select
                      value={filters.category || ""}
                      onChange={(e) =>
                        setFilters((p) => ({ ...p, category: e.target.value }))
                      }
                      className="w-full bg-muted-foreground border border-gray-700 rounded px-3 py-2 text-sm"
                    >
                      <option value="">Any</option>
                      {/* derive categories from items (robust to object/string shapes) */}
                      {categoryOptions.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2">
                      Price Range
                    </label>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <input
                            type="range"
                            min={overallMin}
                            max={overallMax}
                            value={sliderMin}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              // ensure min does not exceed max
                              const newMin = Math.min(v, sliderMax);
                              setSliderMin(newMin);
                              setFilters((p) => ({ ...p, minPrice: newMin }));
                            }}
                            className="w-full"
                          />
                        </div>

                        <div className="flex-1">
                          <input
                            type="range"
                            min={overallMin}
                            max={overallMax}
                            value={sliderMax}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              // ensure max does not go below min
                              const newMax = Math.max(v, sliderMin);
                              setSliderMax(newMax);
                              setFilters((p) => ({ ...p, maxPrice: newMax }));
                            }}
                            className="w-full"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-sm text-gray-300">
                        <div>Min: Rs.{sliderMin}</div>
                        <div>Max: Rs.{sliderMax}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={clearFilters}
                      className="px-4 py-2 w-full bg-transparent border border-gray-600 rounded"
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {loading ? (
            <div>Loading...</div>
          ) : (
            <>
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                    : "space-y-4"
                }
              >
                {paginatedItems.map((it) =>
                  viewMode === "grid" ? (
                    <ItemCard key={it._id} item={it} />
                  ) : (
                    <div
                      key={it._id}
                      className="bg-white/5 rounded-lg p-4 flex gap-4 items-center"
                    >
                      <div className="w-32 h-24 bg-gray-800 flex items-center justify-center overflow-hidden rounded">
                        {it.images && it.images.length > 0 ? (
                          <img
                            src={it.images[0]}
                            alt={it.name}
                            className="object-cover w-full h-full"
                          />
                        ) : (
                          <div className="text-gray-400">No image</div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-white text-lg">
                          {it.name}
                        </h3>
                        <p className="text-sm text-blue-100">
                          {it.description}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <div>
                            <div className="text-sm text-blue-100">Price</div>
                            <div className="font-bold text-white">
                              ${it.price}
                            </div>
                          </div>
                          <div
                            className={`px-2 py-1 rounded text-sm ${
                              it.availability ? "bg-green-600" : "bg-slate-600"
                            }`}
                          >
                            {it.availability ? "Available" : "Unavailable"}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>

              {/* Pagination and results info */}
              <div className="flex items-center justify-between mt-6 text-sm text-gray-400">
                <div>
                  Showing {startIndex + 1}-
                  {Math.min(startIndex + itemsPerPage, filteredItems.length)} of{" "}
                  {filteredItems.length} results
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    className="px-3 py-1 bg-white/5 rounded"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (p) => (
                      <button
                        key={p}
                        onClick={() => setCurrentPage(p)}
                        className={`px-3 py-1 rounded ${
                          currentPage === p
                            ? "bg-accent text-accent-contrast"
                            : "bg-white/5"
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}
                  <button
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    className="px-3 py-1 bg-white/5 rounded"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
