
import { Menu } from "lucide-react";

const AdminTopbar = ({ setIsOpen }) => {
  return (
    <header className="flex h-20 items-center justify-between border-b border-[#292929] bg-[#171717] px-4 sm:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsOpen(true)}
          className="rounded-lg p-2 text-gray-300 transition hover:bg-[#292929] hover:text-[#0E9AA7] lg:hidden"
        >
          <Menu size={23} />
        </button>

        <div>
          <h2 className="text-lg font-semibold text-white">
            Admin Panel
          </h2>

          <p className="hidden text-xs text-gray-400 sm:block">
            Manage your event booking platform
          </p>
        </div>
      </div>
    </header>
  );
};

export default AdminTopbar;
