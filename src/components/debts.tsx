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
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, ArrowDownCircle, ArrowUpCircle, AlertTriangle, CheckCircle, Clock } from "lucide-react"
import { format } from "date-fns"
import { Database } from "@/lib/database.types"

interface Debt {
  id: string
  user_id: string
  direction: 'receivable' | 'payable'
  counterparty_id: string
  principal: number
  currency: string
  start_date: string
  due_date: string | null
  status: 'open' | 'partial' | 'closed' | 'overdue'
  notes: string | null
  created_at: string
  counterparties: { display_name: string; phone: string | null; email: string | null }
  debt_payments: Array<{ id: string; amount: number; paid_at: string; method: string | null }>
  outstanding: number
  total_paid: number
}

interface Counterparty {
  id: string
  display_name: string
}

interface DebtPayment {
  id: string
  amount: number
  paid_at: string
  method: string | null
}

export default function Debts() {
  const [debts, setDebts] = useState<Debt[]>([])
  const [counterparties, setCounterparties] = useState<Counterparty[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null)
  const [activeTab, setActiveTab] = useState('all')

  const [formData, setFormData] = useState({
    direction: 'receivable',
    counterparty_id: '',
    principal: '',
    currency: 'IDR',
    start_date: format(new Date(), 'yyyy-MM-dd'),
    due_date: '',
    notes: '',
    create_reminder: false,
    reminder_channels: ['email']
  })

  const [paymentFormData, setPaymentFormData] = useState({
    amount: '',
    paid_at: format(new Date(), 'yyyy-MM-dd'),
    method: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)

      const [debtsRes, counterpartiesRes] = await Promise.all([
        fetch('/api/debts'),
        fetch('/api/counterparties')
      ])

      if (debtsRes.ok) {
        const debtsData = await debtsRes.json()
        setDebts(debtsData.debts || [])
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
        principal: parseInt(formData.principal) * 100, // Convert to minor units
      }

      const response = await fetch('/api/debts', {
        method: 'POST',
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
        console.error('Failed to create debt')
      }
    } catch (error) {
      console.error('Error creating debt:', error)
    }
  }

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedDebt) return

    try {
      const payload = {
        amount: parseInt(paymentFormData.amount) * 100, // Convert to minor units
        paid_at: paymentFormData.paid_at,
        method: paymentFormData.method
      }

      const response = await fetch(`/api/debts/${selectedDebt.id}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        await fetchData()
        setIsPaymentDialogOpen(false)
        resetPaymentForm()
        setSelectedDebt(null)
      } else {
        console.error('Failed to add payment')
      }
    } catch (error) {
      console.error('Error adding payment:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      direction: 'receivable',
      counterparty_id: '',
      principal: '',
      currency: 'IDR',
      start_date: format(new Date(), 'yyyy-MM-dd'),
      due_date: '',
      notes: '',
      create_reminder: false,
      reminder_channels: ['email']
    })
  }

  const resetPaymentForm = () => {
    setPaymentFormData({
      amount: '',
      paid_at: format(new Date(), 'yyyy-MM-dd'),
      method: ''
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount / 100)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Open</Badge>
      case 'partial':
        return <Badge variant="outline"><ArrowDownCircle className="w-3 h-3 mr-1" />Partial</Badge>
      case 'closed':
        return <Badge variant="default" className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Closed</Badge>
      case 'overdue':
        return <Badge variant="destructive"><AlertTriangle className="w-3 h-3 mr-1" />Overdue</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const filteredDebts = debts.filter(debt => {
    switch (activeTab) {
      case 'receivable':
        return debt.direction === 'receivable'
      case 'payable':
        return debt.direction === 'payable'
      case 'overdue':
        return debt.status === 'overdue'
      default:
        return true
    }
  })

  const totalReceivables = debts
    .filter(d => d.direction === 'receivable' && d.status !== 'closed')
    .reduce((sum, d) => sum + d.outstanding, 0)

  const totalPayables = debts
    .filter(d => d.direction === 'payable' && d.status !== 'closed')
    .reduce((sum, d) => sum + d.outstanding, 0)

  const totalOverdue = debts
    .filter(d => d.status === 'overdue')
    .reduce((sum, d) => sum + d.outstanding, 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Loading debts...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Debts</h1>
          <p className="text-muted-foreground">Manage your receivables and payables</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Debt
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Debt</DialogTitle>
              <DialogDescription>
                Create a new receivable or payable record
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="direction">Type</Label>
                <Select value={formData.direction} onValueChange={(value) => setFormData(prev => ({ ...prev, direction: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="receivable">
                      <div className="flex items-center gap-2">
                        <ArrowUpCircle className="h-4 w-4 text-green-600" />
                        Receivable (Someone owes you)
                      </div>
                    </SelectItem>
                    <SelectItem value="payable">
                      <div className="flex items-center gap-2">
                        <ArrowDownCircle className="h-4 w-4 text-red-600" />
                        Payable (You owe someone)
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="counterparty">Counterparty</Label>
                <Select value={formData.counterparty_id} onValueChange={(value) => setFormData(prev => ({ ...prev, counterparty_id: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select person or company" />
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
                <Label htmlFor="principal">Principal Amount (IDR)</Label>
                <Input
                  id="principal"
                  type="number"
                  placeholder="1000000"
                  value={formData.principal}
                  onChange={(e) => setFormData(prev => ({ ...prev, principal: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label htmlFor="start_date">Start Date</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label htmlFor="due_date">Due Date (Optional)</Label>
                <Input
                  id="due_date"
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, due_date: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Additional notes about this debt"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Debt</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Receivables</CardTitle>
            <ArrowUpCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(totalReceivables)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payables</CardTitle>
            <ArrowDownCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(totalPayables)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(totalOverdue)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Debts</TabsTrigger>
          <TabsTrigger value="receivable">Receivables</TabsTrigger>
          <TabsTrigger value="payable">Payables</TabsTrigger>
          <TabsTrigger value="overdue">Overdue</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Debts</CardTitle>
              <CardDescription>
                {activeTab === 'all' && 'All your debts and receivables'}
                {activeTab === 'receivable' && 'Money owed to you'}
                {activeTab === 'payable' && 'Money you owe'}
                {activeTab === 'overdue' && 'Overdue payments'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Counterparty</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Principal</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead>Outstanding</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDebts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        No debts found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredDebts.map((debt) => (
                      <TableRow key={debt.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{debt.counterparties.display_name}</div>
                            {debt.counterparties.email && (
                              <div className="text-sm text-muted-foreground">{debt.counterparties.email}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {debt.direction === 'receivable' ? (
                              <ArrowUpCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <ArrowDownCircle className="h-4 w-4 text-red-600" />
                            )}
                            <span className="capitalize">{debt.direction}</span>
                          </div>
                        </TableCell>
                        <TableCell>{formatCurrency(debt.principal)}</TableCell>
                        <TableCell>{formatCurrency(debt.total_paid)}</TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(debt.outstanding)}
                        </TableCell>
                        <TableCell>
                          {debt.due_date ? format(new Date(debt.due_date), 'MMM d, yyyy') : '-'}
                        </TableCell>
                        <TableCell>{getStatusBadge(debt.status)}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            {debt.status !== 'closed' && debt.outstanding > 0 && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedDebt(debt)
                                  setIsPaymentDialogOpen(true)
                                }}
                              >
                                Payment
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Payment Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Record a payment for {selectedDebt?.counterparties.display_name}
            </DialogDescription>
          </DialogHeader>
          {selectedDebt && (
            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Outstanding:</span>
                  <span className="font-bold">{formatCurrency(selectedDebt.outstanding)}</span>
                </div>
              </div>

              <div>
                <Label htmlFor="payment_amount">Payment Amount (IDR)</Label>
                <Input
                  id="payment_amount"
                  type="number"
                  placeholder="100000"
                  value={paymentFormData.amount}
                  onChange={(e) => setPaymentFormData(prev => ({ ...prev, amount: e.target.value }))}
                  required
                  max={selectedDebt.outstanding / 100}
                />
              </div>

              <div>
                <Label htmlFor="paid_at">Payment Date</Label>
                <Input
                  id="paid_at"
                  type="date"
                  value={paymentFormData.paid_at}
                  onChange={(e) => setPaymentFormData(prev => ({ ...prev, paid_at: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label htmlFor="method">Payment Method (Optional)</Label>
                <Input
                  id="method"
                  placeholder="Bank transfer, Cash, etc."
                  value={paymentFormData.method}
                  onChange={(e) => setPaymentFormData(prev => ({ ...prev, method: e.target.value }))}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Record Payment</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}