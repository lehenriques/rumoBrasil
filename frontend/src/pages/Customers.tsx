import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, UserPlus, Eye, Trash2, AlertCircle } from 'lucide-react'
import Card from '../components/Card'
import { api } from '../services/api'

interface Customer {
  id: number
  name: string
  email: string
  cpf: string
  phone: string
  balance: number
  created_at: string
}

const Customers = () => {
  const navigate = useNavigate()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [customerTransactions, setCustomerTransactions] = useState<any[]>([])
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    cpf: '',
    phone: ''
  })

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const data = await api.getCustomers()
      setCustomers(data.data || data)
    } catch (error: any) {
      console.error('Erro ao carregar clientes:', error)
      if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
        navigate('/login')
      } else {
        setError('Erro ao carregar clientes. Tente novamente.')
      }
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
    }
    return value
  }

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '')
    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d{1,4})$/, '$1-$2')
    }
    return value
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const maskCPF = (cpf: string) => {
    const numbers = cpf.replace(/\D/g, '')
    if (numbers.length !== 11) return cpf
    return `***.***.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`
  }

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value)
    setFormData({ ...formData, cpf: formatted })
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value)
    setFormData({ ...formData, phone: formatted })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      const dataToSend = {
        ...formData,
        cpf: formData.cpf.replace(/\D/g, ''),
        phone: formData.phone.replace(/\D/g, '')
      }
      await api.createCustomer(dataToSend)
      setShowModal(false)
      setFormData({ name: '', email: '', cpf: '', phone: '' })
      loadCustomers()
    } catch (error: any) {
      console.error('Erro ao criar cliente:', error)
      if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
        navigate('/login')
      } else {
        setError(error.message || 'Erro ao criar cliente. Verifique os dados e tente novamente.')
      }
    }
  }

  const handleViewCustomer = async (customer: Customer) => {
    setSelectedCustomer(customer)
    setShowDetailModal(true)
    try {
      const data = await api.getCustomerTransactions(customer.id)
      setCustomerTransactions(data.data || data || [])
    } catch (error) {
      console.error('Erro ao carregar transações do cliente:', error)
      setCustomerTransactions([])
    }
  }

  const handleDelete = async (id: number) => {
    if (window.confirm('Deseja realmente excluir este cliente?')) {
      setError('')
      try {
        await api.deleteCustomer(id)
        loadCustomers()
      } catch (error: any) {
        console.error('Erro ao excluir cliente:', error)
        if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
          navigate('/login')
        } else {
          setError('Erro ao excluir cliente. Tente novamente.')
        }
      }
    }
  }

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.cpf.includes(searchTerm)
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Clientes</h1>
          <p className="text-neutral-500 mt-1">Gerencie os clientes do sistema</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg hover:shadow-lg transition-all"
        >
          <UserPlus className="w-5 h-5" />
          Novo Cliente
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
          <button
            onClick={() => setError('')}
            className="ml-auto text-red-700 hover:text-red-900"
          >
            ×
          </button>
        </div>
      )}

      <Card>
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              placeholder="Buscar clientes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full bg-neutral-50 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-neutral-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-700">Nome</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-700">Email</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-700">CPF</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-700">Telefone</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-700">Saldo</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-neutral-700">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="border-b border-neutral-100 hover:bg-neutral-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-medium text-sm">{customer.name[0]}</span>
                        </div>
                        <span className="font-medium text-neutral-800">{customer.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-neutral-600">{customer.email}</td>
                    <td className="py-3 px-4 text-neutral-600">{maskCPF(customer.cpf)}</td>
                    <td className="py-3 px-4 text-neutral-600">{customer.phone}</td>
                    <td className="py-3 px-4">
                      <span className={`font-semibold ${Number(customer.balance || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(Number(customer.balance || 0))}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewCustomer(customer)}
                          className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
                          title="Visualizar detalhes"
                        >
                          <Eye className="w-4 h-4 text-neutral-600" />
                        </button>
                        <button
                          onClick={() => handleDelete(customer.id)}
                          className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                          title="Excluir cliente"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold text-neutral-800 mb-4">Novo Cliente</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Nome</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">CPF</label>
                <input
                  type="text"
                  required
                  value={formData.cpf}
                  onChange={handleCPFChange}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Telefone</label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={handlePhoneChange}
                  placeholder="(00) 00000-0000"
                  maxLength={15}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-neutral-200 text-neutral-700 rounded-lg hover:bg-neutral-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Criar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetailModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-neutral-800">{selectedCustomer.name}</h2>
                <p className="text-neutral-500">{selectedCustomer.email}</p>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-neutral-500 hover:text-neutral-700"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-neutral-50 rounded-lg">
                <p className="text-sm text-neutral-500">CPF</p>
                <p className="font-medium text-neutral-800">{maskCPF(selectedCustomer.cpf)}</p>
              </div>
              <div className="p-4 bg-neutral-50 rounded-lg">
                <p className="text-sm text-neutral-500">Telefone</p>
                <p className="font-medium text-neutral-800">{selectedCustomer.phone}</p>
              </div>
              <div className="p-4 bg-neutral-50 rounded-lg col-span-2">
                <p className="text-sm text-neutral-500">Saldo Atual</p>
                <p className={`text-2xl font-bold ${Number(selectedCustomer.balance || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(Number(selectedCustomer.balance || 0))}
                </p>
              </div>
            </div>

            <h3 className="text-lg font-semibold text-neutral-800 mb-3">Histórico de Transações</h3>
            {customerTransactions.length === 0 ? (
              <div className="text-center py-8 text-neutral-500">
                Nenhuma transação encontrada
              </div>
            ) : (
              <div className="space-y-2">
                {customerTransactions.map((transaction: any) => (
                  <div key={transaction.id} className="flex justify-between items-center p-3 bg-neutral-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-neutral-800">{transaction.description}</p>
                      <p className="text-xs text-neutral-500">
                        {new Date(transaction.created_at).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <span className={`font-semibold ${transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                      {transaction.type === 'credit' ? '+' : '-'} {formatCurrency(Number(transaction.amount))}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setShowDetailModal(false)}
              className="w-full mt-6 px-4 py-2 border border-neutral-200 text-neutral-700 rounded-lg hover:bg-neutral-50"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Customers
