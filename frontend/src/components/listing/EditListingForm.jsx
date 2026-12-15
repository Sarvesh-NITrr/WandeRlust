import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@clerk/react";
import { axiosInstance } from "../../lib/axios.js"; // Adjust path if needed

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    country: "",
    location: "",
  });

  const [existingImageUrl, setExistingImageUrl] = useState("");
  const [newImageFile, setNewImageFile] = useState(null);
  const [newPreviewUrl, setNewPreviewUrl] = useState("");

  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 1. Fetch existing listing details on mount
  useEffect(() => {
    const fetchListing = async () => {
      try {
        const { data } = await axiosInstance.get(`/listings/${id}`);
        // Adjust if your API wraps response in { listing } vs returning listing directly
        const listing = data.listing || data;

        setFormData({
          title: listing.title || "",
          description: listing.description || "",
          price: listing.price ?? "",
          country: listing.country || "",
          location: listing.location || "",
        });
        setExistingImageUrl(listing.image?.url || "");
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load listing details.",
        );
      } finally {
        setFetching(false);
      }
    };

    fetchListing();
  }, [id]);

  // 2. Clean up temporary object URL on unmount or image change
  useEffect(() => {
    return () => {
      if (newPreviewUrl) URL.revokeObjectURL(newPreviewUrl);
    };
  }, [newPreviewUrl]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      e.target.value = "";
      return;
    }

    setError("");
    if (newPreviewUrl) URL.revokeObjectURL(newPreviewUrl);
    setNewImageFile(file);
    setNewPreviewUrl(URL.createObjectURL(file));
  };

  // Reverts back to the original saved image if the user cancels their new upload
  const handleCancelNewImage = () => {
    if (newPreviewUrl) URL.revokeObjectURL(newPreviewUrl);
    setNewImageFile(null);
    setNewPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = new FormData();
      payload.append("title", formData.title);
      payload.append("description", formData.description);
      payload.append("price", formData.price);
      payload.append("country", formData.country);
      payload.append("location", formData.location);

      // Only append image if the user actually chose a replacement file
      if (newImageFile) {
        payload.append("image", newImageFile);
      }

      const token = await getToken();

      await axiosInstance.put(`/listings/${id}`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      navigate(`/${id}`); // Navigate back to the listing's show page
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update listing.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-gray-500">
        Loading listing details...
      </div>
    );
  }

  const activePreview = newPreviewUrl || existingImageUrl;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Edit Listing</h2>

      {error && (
        <div className="mb-4 p-3 rounded-md bg-red-50 text-red-600 text-sm border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title
          </label>
          <input
            type="text"
            name="title"
            placeholder="Add a catchy title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            rows="3"
            placeholder="Describe your place"
            value={formData.description}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        {/* Image Preview + Optional Replacement */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {newPreviewUrl ? "New Image Preview" : "Current Listing Image"}
          </label>

          {activePreview && (
            <div className="relative inline-block mb-3">
              <img
                src={activePreview}
                alt="Listing preview"
                className="w-48 h-32 object-cover rounded-md border border-gray-200"
              />
              {newPreviewUrl && (
                <button
                  type="button"
                  onClick={handleCancelNewImage}
                  title="Revert to previous image"
                  className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-black"
                >
                  ✕
                </button>
              )}
            </div>
          )}

          <label className="block text-xs text-gray-500 mb-1">
            Upload a new image to replace the current one (optional)
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-rose-50 file:text-rose-600 hover:file:bg-rose-100"
          />
        </div>

        {/* Price & Country */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Price (per night)
            </label>
            <input
              type="number"
              name="price"
              min="0"
              placeholder="1200"
              value={formData.price}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Country
            </label>
            <input
              type="text"
              name="country"
              placeholder="India"
              value={formData.country}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location
          </label>
          <input
            type="text"
            name="location"
            placeholder="Jaipur, Rajasthan"
            value={formData.location}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-rose-500 hover:bg-rose-600 text-white font-medium px-6 py-2 rounded-md transition disabled:opacity-50"
          >
            {loading ? "Saving Changes..." : "Update Listing"}
          </button>
          <button
            type="button"
            onClick={() => navigate(`/${id}`)}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
