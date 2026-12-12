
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

    const [image, setImage] = useState(null);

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

            const response = await eventAPI.update(event._id, data);

            setSuccess("Event updated successfully");
            setIsEditing(false);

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
        "w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

    const labelClass =
        "mb-2 block text-sm font-medium text-gray-700";

    const formattedDate = event.date
        ? new Date(event.date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        })
        : "Not available";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
        >
            <div
                className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            {isEditing ? "Update Event" : "Event Details"}
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            {isEditing
                                ? "Edit your event information"
                                : "View complete event information"}
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Close"
                        onClick={onClose}
                        className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                    >
                        ✕
                    </button>
                </div>

                {/* Error and Success */}
                {error && (
                    <p
                        role="alert"
                        className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600"
                    >
                        {error}
                    </p>
                )}

                {success && (
                    <p
                        role="status"
                        className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-600"
                    >
                        {success}
                    </p>
                )}

                {isEditing ? (
                    /* Update Form */
                    <form onSubmit={handleUpdate} className="space-y-4">
                        <div>
                            <label htmlFor="event-name" className={labelClass}>
                                Event Name
                            </label>
                            <input
                                id="event-name"
                                name="name"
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
                                    Price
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

                        <div>
                            <label htmlFor="event-image" className={labelClass}>
                                Change Event Image
                            </label>
                            <input
                                id="event-image"
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                            />
                        </div>

                        <div className="flex justify-end gap-3 border-t pt-5">
                            <button
                                type="button"
                                onClick={() => {
                                    setIsEditing(false);
                                    setError("");
                                    setSuccess("");
                                }}
                                disabled={loading}
                                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={loading}
                                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                ) : (
                    /* Event Details */
                    <>
                        <div className="mb-6 overflow-hidden rounded-xl bg-gray-100">
                            {event.image ? (
                                <img
                                    src={event.image}
                                    alt={event.name}
                                    className="h-56 w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-56 items-center justify-center text-gray-400">
                                    No Event Image
                                </div>
                            )}
                        </div>

                        <div className="mb-5">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                                    {event.category}
                                </span>
                            </div>

                            <h3 className="text-2xl font-bold text-gray-900">
                                {event.name}
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-gray-600">
                                {event.description}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="rounded-lg bg-gray-50 p-4">
                                <p className="text-sm text-gray-500">Date</p>
                                <p className="mt-1 font-semibold text-gray-900">
                                    {formattedDate}
                                </p>
                            </div>

                            <div className="rounded-lg bg-gray-50 p-4">
                                <p className="text-sm text-gray-500">Venue</p>
                                <p className="mt-1 font-semibold text-gray-900">
                                    {event.venue}
                                </p>
                            </div>

                            <div className="rounded-lg bg-gray-50 p-4">
                                <p className="text-sm text-gray-500">Ticket Price</p>
                                <p className="mt-1 font-semibold text-gray-900">
                                    {`₹${event.price}`}
                                </p>
                            </div>

                            <div className="rounded-lg bg-gray-50 p-4">
                                <p className="text-sm text-gray-500">Total Seats</p>
                                <p className="mt-1 font-semibold text-gray-900">
                                    {event.totalSeats}
                                </p>
                            </div>

                            <div className="rounded-lg bg-gray-50 p-4 sm:col-span-2">
                                <p className="text-sm text-gray-500">Available Seats</p>
                                <p className="mt-1 font-semibold text-green-700">
                                    {event.availableSeats ?? "Not available"}
                                </p>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-5">
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={loading}
                                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                {loading ? "Please wait..." : "Delete"}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setIsEditing(true);
                                    setError("");
                                    setSuccess("");
                                }}
                                disabled={loading}
                                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                            >
                                Update
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default EventDetailsCard;
