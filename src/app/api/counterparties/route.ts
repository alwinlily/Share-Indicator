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
      .from('counterparties')
      .select('*')
      .eq('user_id', user.id)
      .order('display_name', { ascending: true })

    if (error) {
      console.error('Error fetching counterparties:', error)
      return NextResponse.json({ error: "Failed to fetch counterparties" }, { status: 500 })
    }

    return NextResponse.json({ counterparties: data || [] })
  } catch (error) {
    console.error('Counterparties API error:', error)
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
      .from('counterparties')
      .insert({
        user_id: user.id,
        display_name: body.display_name,
        phone: body.phone,
        email: body.email,
        notes: body.notes,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating counterparty:', error)
      return NextResponse.json({ error: "Failed to create counterparty" }, { status: 500 })
    }

    return NextResponse.json({ counterparty: data })
  } catch (error) {
    console.error('Counterparty creation error:', error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}