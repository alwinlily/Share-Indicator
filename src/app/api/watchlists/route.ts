import { createSupabaseServerClient } from "@/lib/supabase"
import { NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient()

    // Fetch user's watchlists with item counts
    const { data: watchlists, error } = await supabase
      .from('watchlists')
      .select(`
        *,
        watchlist_items (
          id
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Transform data to include item count
    const watchlistsWithCounts = watchlists.map(watchlist => ({
      ...watchlist,
      item_count: watchlist.watchlist_items?.length || 0
    }))

    return NextResponse.json({ watchlists: watchlistsWithCounts })
  } catch (error) {
    console.error('Error fetching watchlists:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const body = await request.json()

    const { name, description } = body

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const { data: watchlist, error } = await supabase
      .from('watchlists')
      .insert([{ name, description }])
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ watchlist })
  } catch (error) {
    console.error('Error creating watchlist:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}