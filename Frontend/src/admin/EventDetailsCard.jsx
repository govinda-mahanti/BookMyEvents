import { useState } from "react";
import { eventAPI } from "../api/axios";

const EventDetailsCard = ({
  event,
  onClose,
  onUpdated,
  onDeleted,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [image, setImage] = useState(null);
  const [imageError, setImageError] = useState(false);

  const [formData, setFormData] = useState({
    name: event.name || "",
    description: event.description || "",
    venue: event.venue || "",
    category: event.category || "",
    date: event.date
      ? new Date(event.date).toISOString().split("T")[0]
      : "",
    price: event.price ?? "",
    totalSeats: event.totalSeats ?? "",
  });

  // Supports both Cloudinary object and string image formats
  const eventImage =
    typeof event.image === "string"
      ? event.image
      : event.image?.url || event.imageUrl || "";

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (file && !file.type.startsWith("image/")) {
      setError("Please select a valid image");
      e.target.value = "";
      return;
    }

    setError("");
    setImage(file || null);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const hasEmptyField = Object.values(formData).some(
      (value) => !String(value).trim()
    );

    if (hasEmptyField) {
      setError("Please fill in all required fields");
      return;
    }

    if (
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) < 0 ||
      !Number.isInteger(Number(formData.totalSeats)) ||
      Number(formData.totalSeats) <= 0
    ) {
      setError("Please enter a valid price and total seats");
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (image) {
        data.append("image", image);
      }

      const response = await eventAPI.update(event._id, data);

      setSuccess("Event updated successfully");
      setIsEditing(false);
      setImage(null);

      if (onUpdated) {
        onUpdated(response.data.event);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update event"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      setLoading(true);

      await eventAPI.delete(event._id);

      if (onDeleted) {
        onDeleted(event._id);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete event"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#EAE3D7] bg-white px-4 py-3 text-[#302F2B] placeholder:text-[#A49C8F] outline-none transition focus:border-[#0E9AA7] focus:ring-2 focus:ring-[#0E9AA7]/15";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#36332E]";

  const formattedDate = event.date
    ? new Date(event.date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#302F2B]/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAE3D7] bg-[#FBF7EE] p-5 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#302F2B]">
              {isEditing ? "Update Event" : "Event Details"}
            </h2>

            <p className="mt-1 text-sm text-[#817B70]">
              {isEditing
                ? "Edit your event information"
                : "View complete event information"}
            </p>
          </div>

          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded-full p-2 text-[#817B70] transition hover:bg-[#EAE3D7] hover:text-[#302F2B]"
          >
            ✕
          </button>
        </div>

        {/* Error and Success */}
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-[#F04E59]/20 bg-[#F04E59]/10 p-3 text-sm font-medium text-[#D93643]"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="mb-4 rounded-xl border border-[#0E9AA7]/20 bg-[#DFF2F1] p-3 text-sm font-medium text-[#087D88]"
          >
            {success}
          </p>
        )}

        {isEditing ? (
          /* Update Form */
          <form onSubmit={handleUpdate} className="space-y-5">
            <div>
              <label htmlFor="event-name" className={labelClass}>
                Event Name
              </label>

              <input
                id="event-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="event-description"
                className={labelClass}
              >
                Description
              </label>

              <textarea
                id="event-description"
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="event-venue" className={labelClass}>
                  Venue
                </label>

                <input
                  id="event-venue"
                  name="venue"
                  value={formData.venue}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="event-category"
                  className={labelClass}
                >
                  Category
                </label>

                <input
                  id="event-category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="event-date" className={labelClass}>
                  Date
                </label>

                <input
                  id="event-date"
                  name="date"
                  type="date"
                  value={formData.date}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="event-price" className={labelClass}>
                  Price (₹)
                </label>

                <input
                  id="event-price"
                  name="price"
                  type="number"
                  min="0"
                  value={formData.price}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="event-totalSeats"
                  className={labelClass}
                >
                  Total Seats
                </label>

                <input
                  id="event-totalSeats"
                  name="totalSeats"
                  type="number"
                  min="1"
                  value={formData.totalSeats}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label htmlFor="event-image" className={labelClass}>
                Change Event Image
              </label>

              <input
                id="event-image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full cursor-pointer rounded-xl border border-[#EAE3D7] bg-white p-3 text-sm text-[#817B70] file:mr-4 file:rounded-lg file:border-0 file:bg-[#DFF2F1] file:px-4 file:py-2 file:font-semibold file:text-[#0E9AA7] hover:file:bg-[#C8E9E7]"
              />

              {image && (
                <p className="mt-2 text-sm text-[#817B70]">
                  Selected: {image.name}
                </p>
              )}
            </div>

            {/* Form Actions */}
            <div className="flex justify-end gap-3 border-t border-[#EAE3D7] pt-5">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setError("");
                  setSuccess("");
                  setImage(null);
                }}
                disabled={loading}
                className="rounded-xl border border-[#EAE3D7] bg-white px-5 py-2.5 text-sm font-semibold text-[#817B70] transition hover:bg-[#F3EDE2] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-[#0E9AA7] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B828D] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        ) : (
          /* Event Details */
          <>
            {/* Event Image */}
            <div className="relative mb-6 h-56 overflow-hidden rounded-2xl bg-[#EAE3D7]">
              {eventImage && !imageError ? (
                <>
                  <img
                    src={eventImage}
                    alt={event.name}
                    className="h-full w-full object-cover"
                    onError={() => setImageError(true)}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                </>
              ) : (
                <div className="flex h-full items-center justify-center text-sm font-medium text-[#817B70]">
                  No Event Image Available
                </div>
              )}
            </div>

            {/* Event Information */}
            <div className="mb-6">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#DFF2F1] px-3 py-1 text-xs font-bold text-[#0E9AA7]">
                  {event.category}
                </span>
              </div>

              <h3 className="text-2xl font-bold text-[#302F2B]">
                {event.name}
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#817B70]">
                {event.description || "No description available."}
              </p>
            </div>

            {/* Event Stats */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#EAE3D7] bg-white p-4">
                <p className="text-sm text-[#817B70]">Date</p>
                <p className="mt-1 font-semibold text-[#302F2B]">
                  {formattedDate}
                </p>
              </div>

              <div className="rounded-xl border border-[#EAE3D7] bg-white p-4">
                <p className="text-sm text-[#817B70]">Venue</p>
                <p className="mt-1 font-semibold text-[#302F2B]">
                  {event.venue}
                </p>
              </div>

              <div className="rounded-xl border border-[#EAE3D7] bg-white p-4">
                <p className="text-sm text-[#817B70]">Ticket Price</p>
                <p className="mt-1 font-bold text-[#0E9AA7]">
                  ₹{event.price}
                </p>
              </div>

              <div className="rounded-xl border border-[#EAE3D7] bg-white p-4">
                <p className="text-sm text-[#817B70]">Total Seats</p>
                <p className="mt-1 font-semibold text-[#302F2B]">
                  {event.totalSeats}
                </p>
              </div>

              <div className="rounded-xl border border-[#0E9AA7]/15 bg-[#DFF2F1] p-4 sm:col-span-2">
                <p className="text-sm text-[#087D88]">
                  Available Seats
                </p>
                <p className="mt-1 text-xl font-bold text-[#0E9AA7]">
                  {event.availableSeats ?? "Not available"}
                </p>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="mt-6 flex items-center justify-between border-t border-[#EAE3D7] pt-5">
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className="rounded-xl bg-[#F04E59] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D93643] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Please wait..." : "Delete Event"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsEditing(true);
                  setError("");
                  setSuccess("");
                }}
                disabled={loading}
                className="rounded-xl bg-[#0E9AA7] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B828D] disabled:opacity-50"
              >
                Update Event
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default EventDetailsCard;