import { createSupabaseServerClient } from "@/lib/supabase"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient()

    const { data: symbols, error } = await supabase
      .from('symbols')
      .select('*')
      .eq('is_active', true)
      .order('ticker', { ascending: true })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ symbols })
  } catch (error) {
    console.error('Error fetching symbols:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}