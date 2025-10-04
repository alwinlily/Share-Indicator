import { createSupabaseServerClient } from "@/lib/supabase"
import { currentUser } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

export async function PUT(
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

    const { data, error } = await supabase
      .from('transactions')
      .update({
        txn_date: body.txn_date,
        type: body.type,
        amount: body.amount,
        currency: body.currency,
        wallet_id: body.wallet_id,
        category_id: body.category_id,
        counterparty_id: body.counterparty_id,
        description: body.description,
        tags: body.tags,
        attachment_url: body.attachment_url,
        meta: body.meta,
        from_wallet_id: body.from_wallet_id,
        to_wallet_id: body.to_wallet_id,
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select(`
        *,
        categories(name, color),
        wallets(name),
        counterparties(display_name)
      `)
      .single()

    if (error) {
      console.error('Error updating transaction:', error)
      return NextResponse.json({ error: "Failed to update transaction" }, { status: 500 })
    }

    return NextResponse.json({ transaction: data })
  } catch (error) {
    console.error('Transaction update error:', error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createSupabaseServerClient()

    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('Error deleting transaction:', error)
      return NextResponse.json({ error: "Failed to delete transaction" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Transaction deletion error:', error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}