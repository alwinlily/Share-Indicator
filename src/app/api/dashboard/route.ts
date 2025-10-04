import { createSupabaseServerClient } from "@/lib/supabase"
import { currentUser } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const from = searchParams.get('from') || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
    const to = searchParams.get('to') || new Date().toISOString().split('T')[0]

    const supabase = await createSupabaseServerClient()

    // Get current month summary
    const [
      { data: transactions },
      { data: wallets },
      { data: debts }
    ] = await Promise.all([
      // Get transactions for the period
      supabase
        .from('transactions')
        .select('type, amount, category_id, categories(name, color)')
        .eq('user_id', user.id)
        .gte('txn_date', from)
        .lte('txn_date', to),

      // Get wallets with balances
      supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_archived', false),

      // Get debts summary
      supabase
        .from('debts')
        .select('direction, principal, status, debt_payments(amount)')
        .eq('user_id', user.id)
    ])

    if (!transactions || !wallets || !debts) {
      return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 })
    }

    // Calculate transaction summaries
    const summary = {
      income: 0,
      expenses: 0,
      transfers: 0,
      investments: 0,
    }

    const categoryBreakdown: Record<string, { name: string; color: string; amount: number; count: number }> = {}

    transactions.forEach(tx => {
      const transaction = tx as {
        type: string;
        amount: number;
        wallet_id?: string;
        from_wallet_id?: string;
        to_wallet_id?: string;
        categories?: { name: string; color: string }[];
      }
      switch (transaction.type) {
        case 'income':
          summary.income += transaction.amount
          break
        case 'expense':
          summary.expenses += transaction.amount
          break
        case 'transfer':
          summary.transfers += transaction.amount
          break
        case 'investment':
          summary.investments += transaction.amount
          break
      }

      if (transaction.type === 'expense' && transaction.categories && transaction.categories.length > 0) {
        const categories = transaction.categories[0] as { name: string; color: string }
        const catName = categories.name
        if (!categoryBreakdown[catName]) {
          categoryBreakdown[catName] = {
            name: catName,
            color: categories.color || '#6B7280',
            amount: 0,
            count: 0
          }
        }
        categoryBreakdown[catName].amount += transaction.amount
        categoryBreakdown[catName].count += 1
      }
    })

    // Calculate wallet balances
    const walletBalances = wallets.map(wallet => {
      const walletTransactions = transactions.filter(tx => {
        const transaction = tx as {
          wallet_id?: string;
          from_wallet_id?: string;
          to_wallet_id?: string;
        }
        return (
          transaction.wallet_id === wallet.id ||
          transaction.from_wallet_id === wallet.id ||
          transaction.to_wallet_id === wallet.id
        )
      })

      let balance = wallet.opening_balance
      walletTransactions.forEach(tx => {
        const transaction = tx as {
          type: string;
          amount: number;
          wallet_id?: string;
          from_wallet_id?: string;
          to_wallet_id?: string;
        }
        if (transaction.type === 'income' && transaction.wallet_id === wallet.id) {
          balance += transaction.amount
        } else if (transaction.type === 'expense' && transaction.wallet_id === wallet.id) {
          balance -= transaction.amount
        } else if (transaction.type === 'transfer') {
          if (transaction.from_wallet_id === wallet.id) balance -= transaction.amount
          if (transaction.to_wallet_id === wallet.id) balance += transaction.amount
        } else if (transaction.type === 'investment' && transaction.wallet_id === wallet.id) {
          balance -= transaction.amount
        } else if (transaction.type === 'repayment_in' && transaction.wallet_id === wallet.id) {
          balance += transaction.amount
        } else if (transaction.type === 'repayment_out' && transaction.wallet_id === wallet.id) {
          balance -= transaction.amount
        }
      })

      return {
        ...wallet,
        balance
      }
    })

    // Calculate debts summary
    const debtsSummary = {
      receivables: 0,
      payables: 0,
      overdue: 0,
    }

    debts.forEach(debt => {
      const totalPaid = debt.debt_payments?.reduce((sum, p) => sum + p.amount, 0) || 0
      const outstanding = debt.principal - totalPaid

      if (outstanding > 0) {
        if (debt.direction === 'receivable') {
          debtsSummary.receivables += outstanding
        } else {
          debtsSummary.payables += outstanding
        }

        if (debt.status === 'overdue') {
          debtsSummary.overdue += outstanding
        }
      }
    })

    // Format category breakdown for charts
    const topCategories = Object.values(categoryBreakdown)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10)
      .map(cat => ({
        ...cat,
        amount: cat.amount / 100 // Convert from minor units
      }))

    return NextResponse.json({
      summary: {
        ...summary,
        income: summary.income / 100,
        expenses: summary.expenses / 100,
        transfers: summary.transfers / 100,
        investments: summary.investments / 100,
        net: (summary.income - summary.expenses) / 100,
      },
      wallets: walletBalances.map(w => ({
        ...w,
        opening_balance: w.opening_balance / 100,
        balance: w.balance / 100
      })),
      debts: {
        ...debtsSummary,
        receivables: debtsSummary.receivables / 100,
        payables: debtsSummary.payables / 100,
        overdue: debtsSummary.overdue / 100,
      },
      topCategories,
      period: { from, to }
    })
  } catch (error) {
    console.error('Dashboard API error:', error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}