// Optional Supabase Edge Function for server-side contact validation, spam filtering,
// and IP rate limiting before inserting into `public.messages`.
//
// Deploy later (after linking your Supabase project) with:
//   supabase functions deploy submit-contact
//
// Then set VITE_CONTACT_ENDPOINT=https://<project-ref>.supabase.co/functions/v1/submit-contact
// (Note: Deno runtime types are not included in Vite's tsconfig; deploy via Supabase CLI.)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN') ?? '*'
const corsHeaders = {
  'Access-Control-Allow-Origin': allowedOrigin,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const rateLimitWindowMs = 60_000
const maxRequestsPerWindow = 5
const ipBuckets = new Map<string, number[]>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (ipBuckets.get(ip) ?? []).filter((timestamp) => now - timestamp < rateLimitWindowMs)
  if (recent.length >= maxRequestsPerWindow) return true
  recent.push(now)
  ipBuckets.set(ip, recent)
  return false
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, message: 'Method not allowed.' }, 405)
  }

  const clientIp =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (isRateLimited(clientIp)) {
    return jsonResponse(
      { ok: false, message: 'Too many messages sent. Please wait a minute and try again.' },
      429,
    )
  }

  let payload: Record<string, unknown>
  try {
    payload = (await request.json()) as Record<string, unknown>
  } catch {
    return jsonResponse({ ok: false, message: 'Invalid request payload.' }, 400)
  }

  // Optional honeypot check
  if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
    return jsonResponse({ ok: false, message: 'Invalid submission.' }, 400)
  }

  const name = typeof payload.name === 'string' ? payload.name.trim() : ''
  const email = typeof payload.email === 'string' ? payload.email.trim() : ''
  const subject = typeof payload.subject === 'string' ? payload.subject.trim() : ''
  const message = typeof payload.message === 'string' ? payload.message.trim() : ''

  const emailValid = email.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
  if (
    name.length < 2 || name.length > 80 ||
    !emailValid ||
    subject.length < 3 || subject.length > 120 ||
    message.length < 20 || message.length > 2000
  ) {
    return jsonResponse(
      { ok: false, message: 'Please check your input lengths and email format.' },
      422,
    )
  }

  // Server-side Edge Function uses runtime env vars injected by Supabase (never exposed to browser).
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')
  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonResponse({ ok: false, message: 'Server configuration is incomplete.' }, 500)
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { error } = await supabase.from('messages').insert({
    sender_name: name,
    email,
    subject,
    message,
  })

  if (error) {
    return jsonResponse(
      { ok: false, message: 'Could not save your message right now. Please try again later.' },
      500,
    )
  }

  return jsonResponse({
    ok: true,
    status: 'confirmed',
    submittedAt: new Date().toISOString(),
    message: 'Thanks — your message has been sent and saved.',
  })
})
