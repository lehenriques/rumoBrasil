import { useAuth } from '../contexts/AuthContext'
import { LogOut, User, Shield } from 'lucide-react'
import Card from '../components/Card'
import { useNavigate } from 'react-router-dom'

const Settings = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-neutral-800">Configurações</h1>
        <p className="text-neutral-500 mt-1">Gerencie suas preferências e conta</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-neutral-800">Perfil</h2>
              <p className="text-sm text-neutral-500">Informações da sua conta</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Nome</label>
              <input
                type="text"
                value={user?.name || ''}
                disabled
                className="w-full px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-600"
              />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-secondary-500 to-secondary-600 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-neutral-800">Segurança</h2>
              <p className="text-sm text-neutral-500">Gerencie sua sessão</p>
            </div>
          </div>

          <div className="space-y-4">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sair da Conta
            </button>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-neutral-800 mb-4">Sobre o Sistema</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-neutral-50 rounded-lg">
            <p className="text-sm text-neutral-500">Versão</p>
            <p className="text-lg font-semibold text-neutral-800">1.0.0</p>
          </div>
          <div className="p-4 bg-neutral-50 rounded-lg">
            <p className="text-sm text-neutral-500">Tecnologia</p>
            <p className="text-lg font-semibold text-neutral-800">React + TypeScript</p>
          </div>
          <div className="p-4 bg-neutral-50 rounded-lg">
            <p className="text-sm text-neutral-500">API</p>
            <p className="text-lg font-semibold text-neutral-800">Laravel</p>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default Settings
