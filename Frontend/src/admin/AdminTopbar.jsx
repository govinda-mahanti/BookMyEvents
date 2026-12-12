
import { Menu, Bell, UserCircle } from "lucide-react";
import { useSelector } from "react-redux";

const AdminTopbar = ({ setIsOpen }) => {
  const { user } = useSelector((state) => state.auth);

  return (
    <header className="flex h-20 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsOpen(true)}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
        >
          <Menu size={23} />
        </button>

        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Admin Panel
          </h2>
          <p className="hidden text-xs text-gray-500 sm:block">
            Manage your event booking platform
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100">
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="flex items-center gap-2 border-l pl-4">
          <UserCircle size={34} className="text-indigo-600" />

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-gray-800">
              {user?.name || "Admin"}
            </p>
            <p className="text-xs capitalize text-gray-500">
              {user?.role || "admin"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminTopbar;
