import { Search, Bell, Menu } from "lucide-react";

export default function Topbar() {
  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-100">
      <div className="flex items-center gap-3">
        <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 lg:hidden">
          <Menu size={18} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-800">Hey Rakib 👋, welcome back!</h1>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative hidden sm:block">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search Products / SKU..."
            className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl w-56 outline-none focus:border-indigo-300 focus:bg-white transition"
          />
        </div>
        <button className="relative p-2 hover:bg-gray-100 rounded-xl text-gray-500">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        <div className="w-9 h-9 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold">
          RK
        </div>
      </div>
    </header>
  );
}
