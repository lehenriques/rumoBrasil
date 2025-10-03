const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082/api'

interface ApiError {
  message: string
  errors?: Record<string, string[]>
}

class ApiClient {
  private baseUrl: string
  private token: string | null

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
    this.token = localStorage.getItem('auth_token')
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      })

      if (!response.ok) {
        // Verifica se é erro de autenticação
        if (response.status === 401 || response.status === 403) {
          this.setToken(null)
          throw { message: 'Unauthorized', status: response.status }
        }

        const error: ApiError = await response.json().catch(() => ({
          message: `Erro HTTP ${response.status}: ${response.statusText}`,
        }))
        throw error
      }

      return response.json()
    } catch (error: any) {
      // Se já é um erro nosso, repassa
      if (error.message || error.status) {
        throw error
      }
      // Erro de rede (servidor offline, CORS, etc)
      throw {
        message: 'Erro na comunicação com o servidor. Verifique se o backend está rodando.',
      }
    }
  }

  setToken(token: string | null) {
    this.token = token
    if (token) {
      localStorage.setItem('auth_token', token)
    } else {
      localStorage.removeItem('auth_token')
    }
  }

  // Auth
  async login(email: string, password: string) {
    const data = await this.request<{ access_token?: string; token?: string; user: any }>('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    const token = data.access_token || data.token
    if (token) {
      this.setToken(token)
    }
    return { ...data, token }
  }

  async logout() {
    await this.request('/logout', { method: 'POST' })
    this.setToken(null)
  }

  async getCurrentUser() {
    return this.request<any>('/me')
  }

  // Customers
  async getCustomers(page = 1) {
    return this.request<any>(`/customers?page=${page}`)
  }

  async getCustomer(id: number) {
    return this.request<any>(`/customers/${id}`)
  }

  async createCustomer(data: {
    name: string
    email: string
    cpf: string
    phone: string
  }) {
    return this.request<any>('/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateCustomer(
    id: number,
    data: Partial<{ name: string; email: string; phone: string }>
  ) {
    return this.request<any>(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteCustomer(id: number) {
    return this.request<void>(`/customers/${id}`, {
      method: 'DELETE',
    })
  }

  // Transactions
  async getTransactions(page = 1) {
    return this.request<any>(`/transactions?page=${page}`)
  }

  async getCustomerTransactions(customerId: number, page = 1) {
    return this.request<any>(`/customers/${customerId}/transactions?page=${page}`)
  }

  async createTransaction(data: {
    customer_id: number
    type: 'credit' | 'debit'
    amount: number
    description: string
  }) {
    return this.request<any>('/transactions', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }
}

export const api = new ApiClient(API_BASE_URL)
