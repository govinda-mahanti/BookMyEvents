
import { useState } from "react";
import { eventAPI } from "../api/axios";

const initialForm = {
  name: "",
  description: "",
  venue: "",
  category: "",
  date: "",
  price: "",
  totalSeats: "",
};

const CreateEvent = ({ onClose, onCreated }) => {
  const [formData, setFormData] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = async (e) => {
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
      Number(formData.price) < 0 ||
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

      const response = await eventAPI.create(data);

      setSuccess("Event created successfully");

      if (onCreated) {
        onCreated(response.data.event);
      }

      setFormData(initialForm);
      setImage(null);

      const imageInput = document.getElementById("event-image");
      if (imageInput) imageInput.value = "";

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to create event"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700";

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Create New Event
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Enter the details to add a new event.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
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
            placeholder="Enter event name"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="event-description" className={labelClass}>
            Description
          </label>
          <textarea
            id="event-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter event description"
            rows={3}
            className={inputClass}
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
              type="text"
              value={formData.venue}
              onChange={handleChange}
              placeholder="Enter venue"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="event-category" className={labelClass}>
              Category
            </label>
            <input
              id="event-category"
              name="category"
              type="text"
              value={formData.category}
              onChange={handleChange}
              placeholder="Enter category"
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
              min={new Date().toISOString().split("T")[0]}
              value={formData.date}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="event-price" className={labelClass}>
              Price
            </label>
            <input
              id="event-price"
              name="price"
              type="number"
              min="0"
              value={formData.price}
              onChange={handleChange}
              placeholder="Enter ticket price"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="event-totalSeats" className={labelClass}>
              Total Seats
            </label>
            <input
              id="event-totalSeats"
              name="totalSeats"
              type="number"
              min="1"
              value={formData.totalSeats}
              onChange={handleChange}
              placeholder="Enter total seats"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="event-image" className={labelClass}>
            Event Image
          </label>
          <input
            id="event-image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full rounded-lg border border-gray-300 p-2 text-sm"
          />
          {image && (
            <p className="mt-2 text-sm text-gray-500">
              Selected: {image.name}
            </p>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="rounded-lg bg-green-50 p-3 text-sm text-green-600"
          >
            {success}
          </p>
        )}

        <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create Event"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEvent;
