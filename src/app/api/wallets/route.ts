import { createSupabaseServerClient } from "@/lib/supabase"
import { currentUser } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createSupabaseServerClient()

    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_archived', false)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Error fetching wallets:', error)
      return NextResponse.json({ error: "Failed to fetch wallets" }, { status: 500 })
    }

    return NextResponse.json({ wallets: data || [] })
  } catch (error) {
    console.error('Wallets API error:', error)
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
      .from('wallets')
      .insert({
        user_id: user.id,
        name: body.name,
        type: body.type,
        opening_balance: body.opening_balance || 0,
        currency: body.currency || 'IDR',
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating wallet:', error)
      return NextResponse.json({ error: "Failed to create wallet" }, { status: 500 })
    }

    return NextResponse.json({ wallet: data })
  } catch (error) {
    console.error('Wallet creation error:', error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}