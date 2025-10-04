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
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const type = searchParams.get('type')
    const category = searchParams.get('category')
    const wallet = searchParams.get('wallet')
    const from = searchParams.get('from')
    const to = searchParams.get('to')

    const supabase = await createSupabaseServerClient()

    let query = supabase
      .from('transactions')
      .select(`
        *,
        categories(name, color),
        wallets(name),
        counterparties(display_name)
      `)
      .eq('user_id', user.id)

    if (type) {
      query = query.eq('type', type)
    }
    if (category) {
      query = query.eq('category_id', category)
    }
    if (wallet) {
      query = query.or(`wallet_id.eq.${wallet},from_wallet_id.eq.${wallet},to_wallet_id.eq.${wallet}`)
    }
    if (from) {
      query = query.gte('txn_date', from)
    }
    if (to) {
      query = query.lte('txn_date', to)
    }

    const { data, error, count } = await query
      .order('txn_date', { ascending: false })
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1)

    if (error) {
      console.error('Error fetching transactions:', error)
      return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 })
    }

    return NextResponse.json({
      transactions: data || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        pages: Math.ceil((count || 0) / limit)
      }
    })
  } catch (error) {
    console.error('Transactions API error:', error)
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
      .from('transactions')
      .insert({
        user_id: user.id,
        txn_date: body.txn_date,
        type: body.type,
        amount: body.amount,
        currency: body.currency || 'IDR',
        wallet_id: body.wallet_id,
        category_id: body.category_id,
        counterparty_id: body.counterparty_id,
        description: body.description,
        tags: body.tags || [],
        attachment_url: body.attachment_url,
        meta: body.meta || {},
        from_wallet_id: body.from_wallet_id,
        to_wallet_id: body.to_wallet_id,
      })
      .select(`
        *,
        categories(name, color),
        wallets(name),
        counterparties(display_name)
      `)
      .single()

    if (error) {
      console.error('Error creating transaction:', error)
      return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 })
    }

    return NextResponse.json({ transaction: data })
  } catch (error) {
    console.error('Transaction creation error:', error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}