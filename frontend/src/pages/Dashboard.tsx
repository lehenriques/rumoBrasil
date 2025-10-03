import { useState, useEffect, useCallback } from 'react'
import { TrendingUp, Users, DollarSign, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import Card from '../components/Card'
import { api } from '../services/api'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalCredits: 0,
    totalDebits: 0,
    balance: 0
  })
  const [recentTransactions, setRecentTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      const [customersData, transactionsData] = await Promise.all([
        api.getCustomers().catch(() => ({ data: [] })),
        api.getTransactions().catch(() => ({ data: [] }))
      ])

      const customers = customersData.data || customersData || []
      const transactions = transactionsData.data || transactionsData || []

      const totalCredits = transactions
        .filter((t: any) => t.type === 'credit')
        .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0)

      const totalDebits = transactions
        .filter((t: any) => t.type === 'debit')
        .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0)

      setStats({
        totalCustomers: customers.length,
        totalCredits,
        totalDebits,
        balance: totalCredits - totalDebits
      })

      setRecentTransactions(transactions.slice(0, 5))
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const statsCards = [
    {
      title: 'Total de Clientes',
      value: stats.totalCustomers.toString(),
      icon: Users,
      color: 'from-primary-500 to-primary-600',
      textColor: 'text-primary-600'
    },
    {
      title: 'Total Créditos',
      value: formatCurrency(stats.totalCredits),
      icon: ArrowUpCircle,
      color: 'from-green-500 to-green-600',
      textColor: 'text-green-600'
    },
    {
      title: 'Total Débitos',
      value: formatCurrency(stats.totalDebits),
      icon: ArrowDownCircle,
      color: 'from-red-500 to-red-600',
      textColor: 'text-red-600'
    },
    {
      title: 'Saldo Total',
      value: formatCurrency(stats.balance),
      icon: DollarSign,
      color: 'from-secondary-500 to-secondary-600',
      textColor: stats.balance >= 0 ? 'text-green-600' : 'text-red-600'
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-neutral-800">Dashboard</h1>
        <p className="text-neutral-500 mt-1">Bem-vindo ao painel administrativo</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-500 font-medium">{stat.title}</p>
                <p className={`text-2xl font-bold mt-2 ${stat.textColor}`}>{stat.value}</p>
              </div>
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-lg font-semibold text-neutral-800 mb-4">Transações Recentes</h2>
          {recentTransactions.length === 0 ? (
            <div className="text-center py-8 text-neutral-500">
              Nenhuma transação encontrada
            </div>
          ) : (
            <div className="space-y-4">
              {recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between pb-4 border-b border-neutral-100 last:border-0">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      transaction.type === 'credit' ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      {transaction.type === 'credit' ? (
                        <ArrowUpCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <ArrowDownCircle className="w-5 h-5 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-neutral-800">
                        {transaction.customer_name || transaction.customer?.name || 'Cliente não identificado'}
                      </p>
                      <p className="text-xs text-neutral-500">{formatDate(transaction.created_at)}</p>
                    </div>
                  </div>
                  <span className={`font-semibold ${
                    transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.type === 'credit' ? '+' : '-'} {formatCurrency(Number(transaction.amount))}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-neutral-800 mb-4">Resumo Financeiro</h2>
          <div className="space-y-4">
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700 font-medium">Entradas</p>
                  <p className="text-2xl font-bold text-green-600 mt-1">
                    {formatCurrency(stats.totalCredits)}
                  </p>
                </div>
                <ArrowUpCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>

            <div className="p-4 bg-red-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-700 font-medium">Saídas</p>
                  <p className="text-2xl font-bold text-red-600 mt-1">
                    {formatCurrency(stats.totalDebits)}
                  </p>
                </div>
                <ArrowDownCircle className="w-8 h-8 text-red-600" />
              </div>
            </div>

            <div className={`p-4 rounded-lg ${
              stats.balance >= 0 ? 'bg-primary-50' : 'bg-red-50'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${
                    stats.balance >= 0 ? 'text-primary-700' : 'text-red-700'
                  }`}>Saldo Total</p>
                  <p className={`text-2xl font-bold mt-1 ${
                    stats.balance >= 0 ? 'text-primary-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(stats.balance)}
                  </p>
                </div>
                <TrendingUp className={`w-8 h-8 ${
                  stats.balance >= 0 ? 'text-primary-600' : 'text-red-600'
                }`} />
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default Dashboard
