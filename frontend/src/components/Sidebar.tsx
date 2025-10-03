import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Package,
  Settings
} from 'lucide-react'

interface SidebarProps {
  isOpen: boolean
}

const Sidebar = ({ isOpen }: SidebarProps) => {
  const menuItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/customers', icon: Users, label: 'Clientes' },
    { path: '/transactions', icon: Package, label: 'Transações' },
    { path: '/settings', icon: Settings, label: 'Configurações' },
  ]

  return (
    <aside
      className={`${
        isOpen ? 'w-64' : 'w-20'
      } bg-white border-r border-neutral-200 transition-all duration-300 ease-in-out`}
    >
      <div className="flex items-center justify-center h-16 border-b border-neutral-200">
        <div className="flex items-center gap-1">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center">
            {!isOpen && (
            <img src="https://www.rumobr.com/wp-content/uploads/2022/12/RumoBrasil-Simbolo-152x152-1.png" alt="Simbolo logo Rumo Brasil" />
            )}
          </div>
          {isOpen && (
            <img src="https://www.rumobr.com/wp-content/uploads/2023/02/logo_pequeno.png" alt="Logo Rumo Brasil" />
          )}
        </div>
      </div>

      <nav className="p-4 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-primary-50 text-primary-600 font-medium'
                  : 'text-neutral-600 hover:bg-neutral-100'
              }`
            }
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {isOpen && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
