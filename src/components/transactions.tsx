"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Filter, Edit, Trash2 } from "lucide-react"
import { format } from "date-fns"
import { Database } from "@/lib/database.types"

interface Transaction {
  id: string
  user_id: string
  txn_date: string
  type: 'expense' | 'income' | 'transfer' | 'investment' | 'receivable' | 'payable' | 'repayment_in' | 'repayment_out'
  amount: number
  currency: string
  wallet_id: string | null
  category_id: string | null
  counterparty_id: string | null
  description: string | null
  tags: string[]
  attachment_url: string | null
  meta: Record<string, unknown>
  from_wallet_id: string | null
  to_wallet_id: string | null
  created_at: string
  updated_at: string
  categories: { name: string; color: string } | null
  wallets: { name: string } | null
  counterparties: { display_name: string } | null
}

interface Wallet {
  id: string
  name: string
  type: string
}

interface Category {
  id: string
  name: string
  kind: string
  color: string | null
}

interface Counterparty {
  id: string
  display_name: string
}

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [counterparties, setCounterparties] = useState<Counterparty[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [filters, setFilters] = useState({
    type: '',
    category: '',
    wallet: '',
    search: ''
  })

  const [formData, setFormData] = useState({
    txn_date: format(new Date(), 'yyyy-MM-dd'),
    type: 'expense',
    amount: '',
    wallet_id: '',
    category_id: '',
    counterparty_id: '',
    description: '',
    tags: '',
    from_wallet_id: '',
    to_wallet_id: ''
  })

  useEffect(() => {
    fetchData()
  }, [filters])

  const fetchData = async () => {
    try {
      setLoading(true)

      // Fetch transactions with filters
      const params = new URLSearchParams()
      if (filters.type) params.append('type', filters.type)
      if (filters.category) params.append('category', filters.category)
      if (filters.wallet) params.append('wallet', filters.wallet)

      const [transactionsRes, walletsRes, categoriesRes, counterpartiesRes] = await Promise.all([
        fetch(`/api/transactions?${params.toString()}`),
        fetch('/api/wallets'),
        fetch('/api/categories'),
        fetch('/api/counterparties')
      ])

      if (transactionsRes.ok) {
        const txData = await transactionsRes.json()
        setTransactions(txData.transactions || [])
      }

      if (walletsRes.ok) {
        const walletsData = await walletsRes.json()
        setWallets(walletsData.wallets || [])
      }

      if (categoriesRes.ok) {
        const categoriesData = await categoriesRes.json()
        setCategories(categoriesData.categories || [])
      }

      if (counterpartiesRes.ok) {
        const counterpartiesData = await counterpartiesRes.json()
        setCounterparties(counterpartiesData.counterparties || [])
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const payload = {
        ...formData,
        amount: parseInt(formData.amount) * 100, // Convert to minor units
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : [],
      }

      const url = editingTransaction ? `/api/transactions/${editingTransaction.id}` : '/api/transactions'
      const method = editingTransaction ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        await fetchData()
        setIsDialogOpen(false)
        resetForm()
      } else {
        console.error('Failed to save transaction')
      }
    } catch (error) {
      console.error('Error saving transaction:', error)
    }
  }

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction)
    setFormData({
      txn_date: transaction.txn_date,
      type: transaction.type,
      amount: (transaction.amount / 100).toString(),
      wallet_id: transaction.wallet_id || '',
      category_id: transaction.category_id || '',
      counterparty_id: transaction.counterparty_id || '',
      description: transaction.description || '',
      tags: transaction.tags.join(', '),
      from_wallet_id: transaction.from_wallet_id || '',
      to_wallet_id: transaction.to_wallet_id || ''
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this transaction?')) {
      try {
        const response = await fetch(`/api/transactions/${id}`, {
          method: 'DELETE',
        })

        if (response.ok) {
          await fetchData()
        }
      } catch (error) {
        console.error('Error deleting transaction:', error)
      }
    }
  }

  const resetForm = () => {
    setFormData({
      txn_date: format(new Date(), 'yyyy-MM-dd'),
      type: 'expense',
      amount: '',
      wallet_id: '',
      category_id: '',
      counterparty_id: '',
      description: '',
      tags: '',
      from_wallet_id: '',
      to_wallet_id: ''
    })
    setEditingTransaction(null)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount / 100)
  }

  const filteredTransactions = transactions.filter(tx =>
    (!filters.search ||
     tx.description?.toLowerCase().includes(filters.search.toLowerCase()) ||
     tx.wallets?.name.toLowerCase().includes(filters.search.toLowerCase()) ||
     tx.categories?.name.toLowerCase().includes(filters.search.toLowerCase()) ||
     tx.counterparties?.display_name.toLowerCase().includes(filters.search.toLowerCase()))
  )

  const filteredCategories = categories.filter(cat => cat.kind === formData.type || formData.type === 'transfer')

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Loading transactions...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Transactions</h1>
          <p className="text-muted-foreground">Manage your income, expenses, and transfers</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Transaction
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
              </DialogTitle>
              <DialogDescription>
                {editingTransaction ? 'Update the transaction details.' : 'Enter the transaction details.'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="type">Type</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expense">Expense</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="transfer">Transfer</SelectItem>
                    <SelectItem value="investment">Investment</SelectItem>
                    <SelectItem value="receivable">Receivable</SelectItem>
                    <SelectItem value="payable">Payable</SelectItem>
                    <SelectItem value="repayment_in">Repayment (In)</SelectItem>
                    <SelectItem value="repayment_out">Repayment (Out)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="txn_date">Date</Label>
                <Input
                  id="txn_date"
                  type="date"
                  value={formData.txn_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, txn_date: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label htmlFor="amount">Amount (IDR)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="100000"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  required
                />
              </div>

              {formData.type === 'transfer' ? (
                <>
                  <div>
                    <Label htmlFor="from_wallet">From Wallet</Label>
                    <Select value={formData.from_wallet_id} onValueChange={(value) => setFormData(prev => ({ ...prev, from_wallet_id: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select source wallet" />
                      </SelectTrigger>
                      <SelectContent>
                        {wallets.map((wallet) => (
                          <SelectItem key={wallet.id} value={wallet.id}>
                            {wallet.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="to_wallet">To Wallet</Label>
                    <Select value={formData.to_wallet_id} onValueChange={(value) => setFormData(prev => ({ ...prev, to_wallet_id: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select destination wallet" />
                      </SelectTrigger>
                      <SelectContent>
                        {wallets.map((wallet) => (
                          <SelectItem key={wallet.id} value={wallet.id}>
                            {wallet.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              ) : (
                <div>
                  <Label htmlFor="wallet">Wallet</Label>
                  <Select value={formData.wallet_id} onValueChange={(value) => setFormData(prev => ({ ...prev, wallet_id: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select wallet" />
                    </SelectTrigger>
                    <SelectContent>
                      {wallets.map((wallet) => (
                        <SelectItem key={wallet.id} value={wallet.id}>
                          {wallet.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {filteredCategories.length > 0 && (
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category_id} onValueChange={(value) => setFormData(prev => ({ ...prev, category_id: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          <div className="flex items-center gap-2">
                            {category.color && <div className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }} />}
                            {category.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label htmlFor="counterparty">Counterparty (Optional)</Label>
                <Select value={formData.counterparty_id} onValueChange={(value) => setFormData(prev => ({ ...prev, counterparty_id: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select counterparty" />
                  </SelectTrigger>
                  <SelectContent>
                    {counterparties.map((counterparty) => (
                      <SelectItem key={counterparty.id} value={counterparty.id}>
                        {counterparty.display_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Transaction description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  placeholder="urgent, business, food"
                  value={formData.tags}
                  onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingTransaction ? 'Update' : 'Add'} Transaction
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <Label htmlFor="filter-search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="filter-search"
                  placeholder="Search transactions..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="filter-type">Type</Label>
              <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All types</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="transfer">Transfer</SelectItem>
                  <SelectItem value="investment">Investment</SelectItem>
                  <SelectItem value="receivable">Receivable</SelectItem>
                  <SelectItem value="payable">Payable</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="filter-category">Category</Label>
              <Select value={filters.category} onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="filter-wallet">Wallet</Label>
              <Select value={filters.wallet} onValueChange={(value) => setFilters(prev => ({ ...prev, wallet: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="All wallets" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All wallets</SelectItem>
                  {wallets.map((wallet) => (
                    <SelectItem key={wallet.id} value={wallet.id}>
                      {wallet.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Transactions</CardTitle>
          <CardDescription>A list of your recent transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Wallet</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    No transactions found
                  </TableCell>
                </TableRow>
              ) : (
                filteredTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      {format(new Date(transaction.txn_date), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{transaction.description || 'No description'}</div>
                        {transaction.counterparties && (
                          <div className="text-sm text-muted-foreground">
                            {transaction.counterparties.display_name}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        transaction.type === 'income' ? 'bg-green-100 text-green-800' :
                        transaction.type === 'expense' ? 'bg-red-100 text-red-800' :
                        transaction.type === 'transfer' ? 'bg-blue-100 text-blue-800' :
                        transaction.type === 'investment' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {transaction.type}
                      </span>
                    </TableCell>
                    <TableCell>
                      {transaction.categories && (
                        <div className="flex items-center gap-2">
                          {transaction.categories.color && (
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: transaction.categories.color }} />
                          )}
                          <span>{transaction.categories.name}</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>{transaction.wallets?.name || '-'}</TableCell>
                    <TableCell className={`text-right font-medium ${
                      transaction.type === 'income' || transaction.type === 'repayment_in' ? 'text-green-600' :
                      transaction.type === 'expense' || transaction.type === 'repayment_out' || transaction.type === 'investment' ? 'text-red-600' :
                      'text-gray-600'
                    }`}>
                      {transaction.type === 'income' || transaction.type === 'repayment_in' ? '+' :
                       transaction.type === 'expense' || transaction.type === 'repayment_out' || transaction.type === 'investment' ? '-' : ''}
                      {formatCurrency(transaction.amount)}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(transaction)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(transaction.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}