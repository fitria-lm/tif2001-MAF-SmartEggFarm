import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  House,
  Warehouse,
  BriefcaseBusiness,
  UserSearch,
  LogOut,
} from "lucide-react";
import { logout } from "../services/auth_service";

const menus = [
  { label: "Beranda", to: "/beranda", icon: House },
  {
    label: "Kandang",
    to: "/kandang",
    icon: Warehouse,
    children: [
      { label: "Data Kandang", to: "/kandang/data-kandang" },
      { label: "Panen", to: "/kandang/panen" },
      { label: "Pakan", to: "/kandang/pakan" },
    ],
  },
  {
    label: "Pemasaran",
    to: "/pemasaran",
    icon: BriefcaseBusiness,
    children: [
      { label: "Penjualan Telur", to: "/pemasaran/penjualan-telur" },
      { label: "Penjualan Lainnya", to: "/pemasaran/penjualan-lainnya" },
    ],
  },  {
    label: "Operasional",
    to: "/operasional",
    icon: UserSearch,
    children: [
      { label: "Pengeluaran", to: "/operasional/pengeluaran" },
      { label: "Pendaftaran Akun", to: "/operasional/pendaftaran-akun" },
    ],
  },
];

const pillClass = (active) =>
  `flex w-full items-center gap-3 rounded-full border border-primary px-4 py-2 text-sm font-semibold transition ${
    active ? "bg-primary-light text-primary" : "bg-primary text-white hover:opacity-90"
  }`;

export default function Sidebar({ open, onClose }) {
  const { pathname } = useLocation();
  const [expanded, setExpanded] = useState(null);
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    onClose();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* Latar gelap, klik untuk menutup drawer */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-black/30 transition-opacity ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed left-0 top-0 z-40 h-full w-64 bg-white px-4 pt-20 shadow-lg transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <nav className="flex flex-col gap-3">
          {menus.map((item) => {
            const Icon = item.icon;

            // Menu tanpa sub-menu
            if (!item.children) {
              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) => pillClass(isActive)}
                >
                  <Icon size={20} />
                  {item.label}
                </NavLink>
              );
            }

            // Menu dengan sub-menu (Kandang, Penjualan)
            const isParentActive = pathname.startsWith(item.to);
            const isOpen = expanded === item.label;

            return (
              <div key={item.label} className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : item.label)}
                  className={pillClass(isParentActive)}
                >
                  <Icon size={20} />
                  {item.label}
                </button>

                {isOpen &&
                  item.children.map((child) => (
                    <NavLink
                      key={child.to}
                      to={child.to}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `ml-6 rounded-full border border-primary px-4 py-1.5 text-xs font-medium transition ${
                          isActive
                            ? "bg-primary-light text-primary"
                            : "bg-white text-primary hover:bg-primary-light/40"
                        }`
                      }
                    >
                      {child.label}
                    </NavLink>
                  ))}
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 flex w-full items-center gap-3 rounded-full border border-red-600 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            <LogOut size={20} />
            Logout
          </button>
        </nav>
      </aside>
    </>
  );
}