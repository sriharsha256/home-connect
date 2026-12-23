import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Loading, ErrorState } from "../components/States";

const EMPTY_FORM = {
  title: "",
  description: "",
  address: "",
  city: "",
  price: "",
  type: "rent",
  bedrooms: "",
  bathrooms: "",
  area: "",
  imageUrls: "", // one URL per line in the textarea
};

// One form used for both creating (/listings/new) and editing (/listings/:id/edit).
export default function ListingForm() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(isEditMode);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditMode) return;
    apiRequest(`/listings/${id}`)
      .then((data) => {
        const listing = data.listing;
        if (user && listing.owner?._id !== user._id) {
          setError("You can only edit your own listings.");
          return;
        }
        setForm({
          title: listing.title,
          description: listing.description,
          address: listing.address,
          city: listing.city,
          price: listing.price,
          type: listing.type,
          bedrooms: listing.bedrooms,
          bathrooms: listing.bathrooms,
          area: listing.area,
          imageUrls: (listing.imageUrls || []).join("\n"),
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEditMode, user]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const payload = {
      title: form.title,
      description: form.description,
      address: form.address,
      city: form.city,
      price: Number(form.price),
      type: form.type,
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      area: Number(form.area),
      imageUrls: form.imageUrls
        .split("\n")
        .map((url) => url.trim())
        .filter(Boolean),
    };

    try {
      if (isEditMode) {
        await apiRequest(`/listings/${id}`, { method: "PUT", body: payload });
        navigate(`/listings/${id}`);
      } else {
        const data = await apiRequest("/listings", { method: "POST", body: payload });
        navigate(`/listings/${data.listing._id}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Loading message="Loading listing…" />;

  const previewImages = form.imageUrls.split("\n").map((u) => u.trim()).filter(Boolean);

  return (
    <main className="container form-page">
      <h1>{isEditMode ? "Edit your listing" : "List your home"}</h1>
      <p className="muted">
        Fill in the details below. For photos, paste image URLs — one per line
        (for example, Unsplash image links).
      </p>

      {error && <ErrorState message={error} />}

      <form onSubmit={handleSubmit} className="form card-form">
        <label>
          Title
          <input
            required
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder="e.g. Bright 2 BHK Apartment near IT Park"
          />
        </label>

        <label>
          Description
          <textarea
            required
            rows="4"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Describe the home, nearby places, furnishing, society amenities…"
          />
        </label>

        <div className="form-grid">
          <label>
            Address
            <input
              required
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              placeholder="Street / society name"
            />
          </label>
          <label>
            City
            <input
              required
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
              placeholder="e.g. Pune"
            />
          </label>
        </div>

        <div className="form-grid">
          <label>
            Listing type
            <select value={form.type} onChange={(e) => update("type", e.target.value)}>
              <option value="rent">For Rent</option>
              <option value="sale">For Sale</option>
            </select>
          </label>
          <label>
            Price (₹{form.type === "rent" ? " per month" : ""})
            <input
              required
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => update("price", e.target.value)}
              placeholder={form.type === "rent" ? "e.g. 25000" : "e.g. 8500000"}
            />
          </label>
        </div>

        <div className="form-grid form-grid-3">
          <label>
            Bedrooms
            <input
              required
              type="number"
              min="0"
              value={form.bedrooms}
              onChange={(e) => update("bedrooms", e.target.value)}
            />
          </label>
          <label>
            Bathrooms
            <input
              required
              type="number"
              min="0"
              value={form.bathrooms}
              onChange={(e) => update("bathrooms", e.target.value)}
            />
          </label>
          <label>
            Area (sq.ft.)
            <input
              required
              type="number"
              min="0"
              value={form.area}
              onChange={(e) => update("area", e.target.value)}
            />
          </label>
        </div>

        <label>
          Image URLs (one per line)
          <textarea
            rows="3"
            value={form.imageUrls}
            onChange={(e) => update("imageUrls", e.target.value)}
            placeholder={"https://images.unsplash.com/photo-…\nhttps://images.unsplash.com/photo-…"}
          />
        </label>

        {previewImages.length > 0 && (
          <div className="image-preview">
            {previewImages.map((src, index) => (
              <img key={src + index} src={src} alt={`Listing preview ${index + 1}`} />
            ))}
          </div>
        )}

        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={submitting}>
            {submitting
              ? "Saving…"
              : isEditMode
                ? "Save changes"
                : "Publish listing"}
          </button>
        </div>
      </form>
    </main>
  );
}
