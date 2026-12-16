import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

/**
 * Supabase Edge Function: Attendance Scheduler Trigger
 */
Deno.serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const runtimeEnv = (Deno.env.get('MEALIEZ_ENV') || '').toLowerCase()
    if (Deno.env.get('MEALIEZ_DISABLE_CRON_FUNCTIONS') === 'true') {
      return new Response(
        JSON.stringify({
          error: 'CRON_DISABLED_IN_NON_PROD: Attendance scheduler function is disabled in this environment.',
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 503 }
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Internal environment configuration missing')
    }

    if (runtimeEnv !== 'production' && supabaseUrl.includes('jplvixcpovpsjgsjgpks')) {
      return new Response(
        JSON.stringify({
          error: 'BLOCKED_PROD_SUPABASE_ENDPOINT: Non-production function cannot target PROD Supabase project.',
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 503 }
      )
    }

    const expectedCronSecret = Deno.env.get('MEALIEZ_CRON_SECRET')
    if (expectedCronSecret) {
      const authHeader = req.headers.get('authorization') || ''
      if (authHeader !== `Bearer ${expectedCronSecret}`) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized cron caller' }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
        )
      }
    }

    // Initialize Supabase Admin Client
    const supabaseAdmin = createClient(
      supabaseUrl,
      supabaseKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Call the stored procedure
    const { data, error } = await supabaseAdmin.rpc('process_attendance_schedules')

    if (error) {
      console.error('[AUTO-SESSION] RPC Error:', error)
      throw error
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Scheduler processed successfully' }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200 
      }
    )

  } catch (err: any) {
    console.error('[AUTO-SESSION] Fatal Error:', err.message)
    return new Response(
      JSON.stringify({ error: err.message }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500 
      }
    )
  }
})
