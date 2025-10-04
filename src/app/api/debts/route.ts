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
    const direction = searchParams.get('direction') // 'receivable' or 'payable'
    const status = searchParams.get('status')

    const supabase = await createSupabaseServerClient()

    let query = supabase
      .from('debts')
      .select(`
        *,
        counterparties(display_name, phone, email),
        debt_payments(
          id,
          amount,
          paid_at,
          method,
          created_at
        )
      `)
      .eq('user_id', user.id)

    if (direction) {
      query = query.eq('direction', direction)
    }
    if (status) {
      query = query.eq('status', status)
    }

    const { data, error } = await query
      .order('due_date', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching debts:', error)
      return NextResponse.json({ error: "Failed to fetch debts" }, { status: 500 })
    }

    // Calculate outstanding amount for each debt
    const debtsWithOutstanding = (data || []).map(debt => {
      const totalPaid = debt.debt_payments?.reduce((sum: number, payment: { amount: number }) => sum + payment.amount, 0) || 0
      return {
        ...debt,
        outstanding: debt.principal - totalPaid,
        total_paid: totalPaid
      }
    })

    return NextResponse.json({ debts: debtsWithOutstanding })
  } catch (error) {
    console.error('Debts API error:', error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const supabase = await createSupabaseServerClient()

    const { data, error } = await supabase
      .from('debts')
      .insert({
        user_id: user.id,
        direction: body.direction,
        counterparty_id: body.counterparty_id,
        principal: body.principal,
        currency: body.currency || 'IDR',
        start_date: body.start_date,
        due_date: body.due_date,
        notes: body.notes,
      })
      .select(`
        *,
        counterparties(display_name, phone, email)
      `)
      .single()

    if (error) {
      console.error('Error creating debt:', error)
      return NextResponse.json({ error: "Failed to create debt" }, { status: 500 })
    }

    // Create reminder if requested
    if (body.create_reminder && body.due_date) {
      const { error: reminderError } = await supabase
        .from('reminders')
        .insert({
          user_id: user.id,
          type: 'debt',
          debt_id: data.id,
          title: `Reminder: ${body.direction === 'receivable' ? 'Collect' : 'Pay'} ${data.counterparties.display_name}`,
          message: `Amount: ${body.principal / 100} ${data.currency}`,
          channel: body.reminder_channels || ['email'],
          due_at: new Date(body.due_date).toISOString(),
        })

      if (reminderError) {
        console.error('Error creating reminder:', reminderError)
        // Don't fail the whole request if reminder creation fails
      }
    }

    return NextResponse.json({
      debt: {
        ...data,
        outstanding: data.principal,
        total_paid: 0
      }
    })
  } catch (error) {
    console.error('Debt creation error:', error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}