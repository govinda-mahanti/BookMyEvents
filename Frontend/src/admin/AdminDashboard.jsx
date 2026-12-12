const AdminDashboard = () => {
  const stats = [
    { title: "Total Events", value: "24" },
    { title: "Total Bookings", value: "1,250" },
    { title: "Total Users", value: "850" },
    { title: "Revenue", value: "₹2,45,000" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back! Here's what's happening with your platform.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <p className="text-sm text-gray-500">{stat.title}</p>
            <h2 className="mt-3 text-2xl font-bold text-gray-800">
              {stat.value}
            </h2>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
