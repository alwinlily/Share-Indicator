import { createSupabaseServerClient } from "@/lib/supabase"
import { currentUser } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const supabase = await createSupabaseServerClient()

    // Create debt payment
    const { data: payment, error: paymentError } = await supabase
      .from('debt_payments')
      .insert({
        user_id: user.id,
        debt_id: id,
        transaction_id: body.transaction_id,
        amount: body.amount,
        paid_at: body.paid_at,
        method: body.method,
      })
      .select()
      .single()

    if (paymentError) {
      console.error('Error creating debt payment:', paymentError)
      return NextResponse.json({ error: "Failed to create debt payment" }, { status: 500 })
    }

    // Calculate total payments and update debt status
    const { data: payments } = await supabase
      .from('debt_payments')
      .select('amount')
      .eq('user_id', user.id)
      .eq('debt_id', id)

    const totalPaid = payments?.reduce((sum, p) => sum + p.amount, 0) || 0

    // Get debt principal
    const { data: debt } = await supabase
      .from('debts')
      .select('principal, due_date')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (debt) {
      let newStatus = 'open'
      if (totalPaid >= debt.principal) {
        newStatus = 'closed'
      } else if (totalPaid > 0) {
        newStatus = 'partial'
      }

      // Check if overdue
      if (newStatus !== 'closed' && debt.due_date && new Date(debt.due_date) < new Date()) {
        newStatus = 'overdue'
      }

      await supabase
        .from('debts')
        .update({ status: newStatus })
        .eq('id', id)
        .eq('user_id', user.id)
    }

    return NextResponse.json({ payment })
  } catch (error) {
    console.error('Debt payment creation error:', error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}