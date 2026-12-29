import assert from 'node:assert/strict'
import { createServer } from 'vite'

let passed = 0
let failed = 0

async function runTest(name, fn) {
  try {
    await fn()
    passed += 1
    console.log(`PASS  ${name}`)
  } catch (error) {
    failed += 1
    console.error(`FAIL  ${name}`)
    console.error(`      ${error instanceof Error ? error.stack || error.message : String(error)}`)
  }
}

function mockFetch(impl) {
  const original = globalThis.fetch
  globalThis.fetch = impl
  return () => {
    globalThis.fetch = original
  }
}

const server = await createServer({
  configFile: false,
  envDir: false,
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
})

try {
  const errorsMod = await server.ssrLoadModule('/src/lib/errors.ts')
  const validationMod = await server.ssrLoadModule('/src/lib/validations/contact.schema.ts')
  const apiClientMod = await server.ssrLoadModule('/src/services/api/client.ts')
  const supabaseMod = await server.ssrLoadModule('/src/lib/supabase/client.ts')
  const mappersMod = await server.ssrLoadModule('/src/lib/supabase/mappers.ts')
  const profileService = await server.ssrLoadModule('/src/services/profile.service.ts')
  const projectsService = await server.ssrLoadModule('/src/services/projects.service.ts')
  const skillsService = await server.ssrLoadModule('/src/services/skills.service.ts')
  const educationService = await server.ssrLoadModule('/src/services/education.service.ts')
  const experienceService = await server.ssrLoadModule('/src/services/experience.service.ts')
  const contactService = await server.ssrLoadModule('/src/services/contact.service.ts')
  const contactHandlerMod = await server.ssrLoadModule('/supabase/functions/submit-contact/handler.ts')

  const validMessage = {
    name: '  Aarav Mehta  ',
    email: '  aarav@example.com  ',
    subject: '  Internship inquiry  ',
    message: '  Hello! I would love to discuss a Software Engineer internship opportunity with our team.  ',
  }

  // --- Error handling ---
  await runTest('normalizeError maps network TypeError to NETWORK_ERROR without leaking internals', () => {
    const err = errorsMod.normalizeError(new TypeError('Failed to fetch internal://secret-host'))
    assert.equal(err.code, 'NETWORK_ERROR')
    assert.equal(err.userMessage.includes('secret-host'), false)
  })

  await runTest('normalizeError hides unknown raw error strings', () => {
    const msg = errorsMod.toUserErrorMessage(new Error('SQLSTATE 42P01 password=supersecret'))
    assert.equal(msg.includes('supersecret'), false)
    assert.equal(msg.includes('SQLSTATE'), false)
  })

  await runTest('normalizeError recognizes AbortError', () => {
    const err = errorsMod.normalizeError(new DOMException('aborted', 'AbortError'))
    assert.equal(err.code, 'ABORTED')
    assert.equal(errorsMod.isAbortError(err), true)
  })

  // --- Contact validation ---
  await runTest('validateContactInput accepts and trims valid values', () => {
    const result = validationMod.validateContactInput(validMessage)
    assert.equal(result.success, true)
    assert.equal(result.data.name, 'Aarav Mehta')
    assert.equal(result.data.email, 'aarav@example.com')
    assert.equal(result.data.subject, 'Internship inquiry')
  })

  await runTest('validateContactInput rejects empty, invalid email, short, and oversized inputs', () => {
    const empty = validationMod.validateContactInput({ name: ' ', email: '', subject: '', message: '' })
    assert.equal(empty.success, false)
    assert.ok(empty.fieldErrors.name && empty.fieldErrors.email && empty.fieldErrors.subject && empty.fieldErrors.message)

    const bad = validationMod.validateContactInput({
      name: 'a'.repeat(81),
      email: 'not-an-email',
      subject: 's'.repeat(121),
      message: 'short',
    })
    assert.equal(bad.success, false)
    assert.ok(bad.fieldErrors.name && bad.fieldErrors.email && bad.fieldErrors.subject && bad.fieldErrors.message)
  })

  // --- API client ---
  await runTest('isSafeEndpointUrl enforces safe protocols', () => {
    assert.equal(apiClientMod.isSafeEndpointUrl('/api/contact'), true)
    assert.equal(apiClientMod.isSafeEndpointUrl('https://example.com/contact'), true)
    assert.equal(apiClientMod.isSafeEndpointUrl('http://localhost:3000/contact'), true)
    assert.equal(apiClientMod.isSafeEndpointUrl('http://example.com/contact'), false)
    assert.equal(apiClientMod.isSafeEndpointUrl('javascript:alert(1)'), false)
  })

  await runTest('requestJson handles empty body, HTTP 500 masking, 204, invalid JSON, and timeout', async () => {
    let restore = mockFetch(async () => new Response('', { status: 200 }))
    try {
      await assert.rejects(
        () => apiClientMod.requestJson('https://example.com/data'),
        (err) => errorsMod.isAppError(err) && err.code === 'EMPTY_RESPONSE',
      )
    } finally {
      restore()
    }

    restore = mockFetch(async () => new Response('secret_key=xyz', { status: 500 }))
    try {
      await assert.rejects(
        () => apiClientMod.requestJson('https://example.com/data'),
        (err) =>
          errorsMod.isAppError(err) &&
          err.code === 'REQUEST_FAILED' &&
          !err.userMessage.includes('secret_key'),
      )
    } finally {
      restore()
    }

    restore = mockFetch(async () => new Response(null, { status: 204 }))
    try {
      assert.equal(await apiClientMod.requestJson('https://example.com/data', { method: 'POST' }), null)
    } finally {
      restore()
    }

    restore = mockFetch(async () => new Response('{invalid', { status: 200 }))
    try {
      await assert.rejects(
        () => apiClientMod.requestJson('https://example.com/data'),
        (err) => errorsMod.isAppError(err) && err.code === 'REQUEST_FAILED',
      )
    } finally {
      restore()
    }

    restore = mockFetch(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))
        }),
    )
    try {
      await assert.rejects(
        () => apiClientMod.requestJson('https://example.com/slow', { timeoutMs: 25 }),
        (err) => errorsMod.isAppError(err) && err.code === 'TIMEOUT_ERROR',
      )
    } finally {
      restore()
    }
  })

  // --- Supabase client safety & Storage URL resolution ---
  await runTest('Supabase client throws CONFIGURATION_ERROR without env vars (never fakes connection)', () => {
    assert.equal(supabaseMod.isSupabaseConfigured(), false)
    assert.throws(
      () => supabaseMod.getSupabaseClient(),
      (err) => errorsMod.isAppError(err) && err.code === 'CONFIGURATION_ERROR',
    )
  })

  await runTest('resolveStoragePublicUrl preserves safe URLs and blocks unsafe schemes', () => {
    assert.equal(
      supabaseMod.resolveStoragePublicUrl('project-images', 'https://cdn.example.com/a.webp'),
      'https://cdn.example.com/a.webp',
    )
    assert.equal(
      supabaseMod.resolveStoragePublicUrl('resume', '/resume.pdf'),
      '/resume.pdf',
    )
    assert.equal(
      supabaseMod.resolveStoragePublicUrl('profile-images', 'javascript:alert(1)'),
      null,
    )
    assert.equal(
      supabaseMod.resolveStoragePublicUrl('profile-images', 'portrait.webp'),
      null,
    )
  })

  await runTest('mapSupabaseError maps PostgREST codes safely without leaking SQL internals', () => {
    const checkErr = supabaseMod.mapSupabaseError({ code: '23514', message: 'violates constraint secret_tbl' })
    assert.equal(checkErr.code, 'VALIDATION_ERROR')
    assert.equal(checkErr.userMessage.includes('secret_tbl'), false)

    const rlsErr = supabaseMod.mapSupabaseError({ code: '42501', message: 'permission denied' })
    assert.equal(rlsErr.code, 'REQUEST_FAILED')
    assert.equal(rlsErr.status, 403)

    const notFoundErr = supabaseMod.mapSupabaseError({ code: 'PGRST116', message: '0 rows' })
    assert.equal(notFoundErr.code, 'NOT_FOUND')
  })

  // --- Database-to-domain mappers ---
  await runTest('mapProfileRow sanitizes social links and resolves nullable media cleanly', () => {
    const mapped = mappersMod.mapProfileRow({
      id: '1',
      name: 'Test Owner',
      title: 'Engineer',
      bio: 'Bio text here.',
      story: null,
      profile_image: 'https://cdn.example.com/me.webp',
      email: null,
      resume_url: '/resume.pdf',
      social_links: [
        { label: 'GitHub', href: 'https://github.com/example', platform: 'github' },
        { label: 'Bad', href: 'javascript:alert(1)', platform: 'github' },
      ],
      interests: ['DBMS'],
      development_journey: ['Built apps'],
      objectives: ['Grow'],
      is_primary: true,
      created_at: '',
      updated_at: '',
    })
    assert.equal(mapped.profileImage, 'https://cdn.example.com/me.webp')
    assert.equal(mapped.resumeUrl, '/resume.pdf')
    assert.equal(mapped.socialLinks.length, 1)
    assert.equal(mapped.socialLinks[0].label, 'GitHub')
  })

  await runTest('mapProjectRow omits duplicate liveUrl and handles nullable image/github', () => {
    const mapped = mappersMod.mapProjectRow({
      id: '1',
      slug: 'sample-project',
      title: 'Sample',
      category: 'Web · 2026',
      description: 'Description text.',
      technologies: ['React', 'SQL'],
      image_url: null,
      image_alt: '',
      github_url: 'https://github.com/example/repo',
      live_url: 'https://github.com/example/repo',
      featured: true,
      display_order: 1,
      created_at: '',
      updated_at: '',
    })
    assert.equal(mapped.id, 'sample-project')
    assert.equal(mapped.image, null)
    assert.equal(mapped.githubUrl, 'https://github.com/example/repo')
    assert.equal(mapped.liveUrl, undefined)
  })

  await runTest('mapSkillRows groups rows by category sorted by display_order', () => {
    const grouped = mappersMod.mapSkillRows([
      { id: '2', name: 'SQL', category: 'Database', display_order: 2, created_at: '', updated_at: '' },
      { id: '1', name: 'MySQL', category: 'Database', display_order: 1, created_at: '', updated_at: '' },
      { id: '3', name: 'Java', category: 'Programming', display_order: 1, created_at: '', updated_at: '' },
    ])
    assert.equal(grouped.length, 2)
    const db = grouped.find((g) => g.name === 'Database')
    assert.deepEqual(db.technologies, ['MySQL', 'SQL'])
  })

  await runTest('mapEducationRow and mapExperienceRow format date ranges and sort certifications', () => {
    const edu = mappersMod.mapEducationRow({
      id: '1',
      institution: 'Example University',
      degree: 'B.Tech',
      field: 'Computer Engineering',
      start_date: '2023-07-01',
      end_date: '2027-06-30',
      description: 'Summary',
      achievements: [],
      display_order: 1,
      created_at: '',
      updated_at: '',
    })
    assert.equal(edu.degree, 'B.Tech in Computer Engineering')
    assert.equal(edu.period, '2023 — 2027')

    const exp = mappersMod.mapExperienceRow({
      id: '1',
      organization: 'Org',
      role: 'Developer',
      start_date: '2024-01-01',
      end_date: null,
      description: 'Work',
      responsibilities: ['Build'],
      achievements: [],
      display_order: 1,
      created_at: '',
      updated_at: '',
      experience_certifications: [
        { id: 'c2', experience_id: '1', title: 'Second', url: 'https://example.com/2', display_order: 2, created_at: '' },
        { id: 'c1', experience_id: '1', title: 'First', url: 'https://example.com/1', display_order: 1, created_at: '' },
        { id: 'c3', experience_id: '1', title: 'Unsafe', url: 'javascript:bad()', display_order: 3, created_at: '' },
      ],
    })
    assert.equal(exp.duration, '2024 — Present')
    assert.deepEqual(exp.certifications.map((c) => c.title), ['First', 'Second'])
  })

  // --- Services fail honestly when Supabase is unconfigured ---
  await runTest('all read services throw CONFIGURATION_ERROR when Supabase env vars are missing', async () => {
    for (const [label, call] of [
      ['getProfile', () => profileService.getProfile()],
      ['getProjects', () => projectsService.getProjects()],
      ['getFeaturedProjects', () => projectsService.getFeaturedProjects()],
      ['getSkills', () => skillsService.getSkills()],
      ['getEducation', () => educationService.getEducation()],
      ['getExperience', () => experienceService.getExperience()],
    ]) {
      await assert.rejects(
        call,
        (err) => errorsMod.isAppError(err) && err.code === 'CONFIGURATION_ERROR',
        `${label} should throw CONFIGURATION_ERROR`,
      )
    }
  })

  await runTest('getProjectById rejects blank slug with VALIDATION_ERROR', async () => {
    await assert.rejects(
      () => projectsService.getProjectById('   '),
      (err) => errorsMod.isAppError(err) && err.code === 'VALIDATION_ERROR',
    )
  })

  // --- Contact service ---
  await runTest('submitContactMessage blocks honeypot bots and invalid payloads before network call', async () => {
    contactService.resetContactCooldown()
    let fetchCalled = false
    const restore = mockFetch(async () => {
      fetchCalled = true
      return new Response(JSON.stringify({ ok: true }), { status: 200 })
    })
    try {
      await assert.rejects(
        () =>
          contactService.submitContactMessage(validMessage, {
            endpointOverride: 'https://example.com/contact',
            honeypot: 'http://spam-bot.invalid',
          }),
        (err) => errorsMod.isAppError(err) && err.code === 'VALIDATION_ERROR',
      )
      await assert.rejects(
        () =>
          contactService.submitContactMessage(
            { name: '', email: 'bad', subject: '', message: 'short' },
            { endpointOverride: 'https://example.com/contact' },
          ),
        (err) => errorsMod.isAppError(err) && err.code === 'VALIDATION_ERROR' && Boolean(err.fieldErrors),
      )
      assert.equal(fetchCalled, false)
    } finally {
      restore()
    }
  })

  await runTest('submitContactMessage throws CONFIGURATION_ERROR when unconfigured (no fake success)', async () => {
    contactService.resetContactCooldown()
    assert.equal(contactService.isContactDeliveryConfigured(), false)
    await assert.rejects(
      () => contactService.submitContactMessage(validMessage),
      (err) => errorsMod.isAppError(err) && err.code === 'CONFIGURATION_ERROR',
    )
  })

  await runTest('submitContactMessage confirms only on explicit 2xx and enforces repeat cooldown', async () => {
    contactService.resetContactCooldown()
    let restore = mockFetch(async () => new Response(JSON.stringify({ ok: false }), { status: 200 }))
    try {
      await assert.rejects(
        () =>
          contactService.submitContactMessage(validMessage, {
            endpointOverride: 'https://example.com/contact',
          }),
        (err) => errorsMod.isAppError(err) && err.code === 'REQUEST_FAILED',
      )
    } finally {
      restore()
    }

    restore = mockFetch(
      async () =>
        new Response(
          JSON.stringify({ ok: true, submittedAt: '2026-12-29T05:00:00Z', message: 'Saved.' }),
          { status: 200 },
        ),
    )
    try {
      const result = await contactService.submitContactMessage(validMessage, {
        endpointOverride: 'https://example.com/contact',
      })
      assert.equal(result.status, 'confirmed')
      assert.equal(result.message, 'Saved.')

      await assert.rejects(
        () =>
          contactService.submitContactMessage(validMessage, {
            endpointOverride: 'https://example.com/contact',
          }),
        (err) => errorsMod.isAppError(err) && err.code === 'REQUEST_FAILED',
      )
    } finally {
      restore()
      contactService.resetContactCooldown()
    }
  })

  // --- Edge Function handler tests (storage-first, Resend, idempotency, rate limiting, security) ---
  function createInMemoryStore() {
    const rows = []
    let nextId = 1
    return {
      rows,
      async findByIdempotencyKey(key) {
        return rows.find((r) => r.idempotency_key === key) ?? null
      },
      async countRecentByIpHash(ipHash, sinceIso) {
        return rows.filter((r) => r.sender_ip_hash === ipHash && r.created_at >= sinceIso).length
      },
      async insertMessage(record) {
        if (record.idempotency_key && rows.some((r) => r.idempotency_key === record.idempotency_key)) {
          return { ok: false, conflict: true }
        }
        const stored = {
          id: `msg-${nextId++}`,
          sender_name: record.sender_name,
          email: record.email,
          subject: record.subject,
          message: record.message,
          idempotency_key: record.idempotency_key,
          sender_ip_hash: record.sender_ip_hash,
          created_at: new Date().toISOString(),
          notification_status: 'pending',
          notification_attempts: 0,
          notification_error: null,
          resend_email_id: null,
          notified_at: null,
        }
        rows.push(stored)
        return { ok: true, record: { ...stored } }
      },
      async markNotificationSent(id, attempts, emailId, notifiedAtIso) {
        const row = rows.find((r) => r.id === id)
        if (row) {
          row.notification_status = 'sent'
          row.notification_attempts = attempts
          row.resend_email_id = emailId
          row.notified_at = notifiedAtIso
          row.notification_error = null
        }
      },
      async markNotificationFailed(id, attempts, sanitizedError) {
        const row = rows.find((r) => r.id === id)
        if (row) {
          row.notification_status = 'failed'
          row.notification_attempts = attempts
          row.notification_error = sanitizedError
        }
      },
    }
  }

  function makePostRequest(body, headers = {}) {
    return new Request('https://project.supabase.co/functions/v1/submit-contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.10', ...headers },
      body: JSON.stringify(body),
    })
  }

  await runTest('Edge Function stores message first, ignores spoofed recipient, escapes HTML, and marks sent', async () => {
    const store = createInMemoryStore()
    const sentEmails = []
    const events = []
    const origInsert = store.insertMessage.bind(store)
    store.insertMessage = async (rec) => {
      events.push('store')
      return origInsert(rec)
    }

    const handler = contactHandlerMod.createContactRequestHandler({
      store,
      hashIp: async (ip) => `hash-${ip}`,
      sendEmail: async (payload) => {
        events.push('email')
        sentEmails.push(payload)
        return { ok: true, emailId: 're_email_123' }
      },
      config: {
        notificationEmail: 'owner@example.com',
        senderEmail: 'Portfolio <noreply@verified.example.com>',
        allowedOrigin: 'https://portfolio.example.com',
      },
    })

    const res = await handler(
      makePostRequest(
        {
          name: 'Visitor <script>alert(1)</script>',
          email: 'visitor@example.com',
          subject: 'Hello\r\nBcc: evil@attacker.com',
          message: 'Testing full end-to-end contact notification storage and escaping behavior.',
          to: 'attacker@evil.com',
          recipient: 'attacker@evil.com',
          idempotencyKey: 'key-valid-123456',
        },
        { origin: 'https://portfolio.example.com' },
      ),
    )

    const body = await res.json()
    assert.equal(res.status, 201)
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://portfolio.example.com')
    assert.deepEqual(events, ['store', 'email'])
    assert.equal(body.ok, true)
    assert.equal(body.notificationStatus, 'sent')
    assert.equal(sentEmails.length, 1)
    assert.equal(sentEmails[0].to, 'owner@example.com')
    assert.equal(sentEmails[0].replyTo, 'visitor@example.com')
    assert.equal(sentEmails[0].subject.includes('\r'), false)
    assert.equal(sentEmails[0].subject.includes('\n'), false)
    assert.equal(sentEmails[0].html.includes('<script>'), false)
    assert.ok(sentEmails[0].html.includes('&lt;script&gt;'))
    assert.ok(sentEmails[0].text.includes(store.rows[0].created_at))
    assert.equal(sentEmails[0].idempotencyKey, 'contact-msg-msg-1')
    assert.equal(store.rows[0].notification_status, 'sent')
    assert.equal(store.rows[0].resend_email_id, 're_email_123')
  })

  await runTest('Edge Function rejects invalid payloads and honeypot bots without storing or emailing', async () => {
    const store = createInMemoryStore()
    let emailCalled = false
    const handler = contactHandlerMod.createContactRequestHandler({
      store,
      hashIp: async () => 'h',
      sendEmail: async () => {
        emailCalled = true
        return { ok: true, emailId: 'x' }
      },
      config: { notificationEmail: 'owner@example.com', senderEmail: 'noreply@example.com' },
    })

    const badRes = await handler(makePostRequest({ name: 'A', email: 'nope', subject: 'Hi', message: 'short' }))
    assert.equal(badRes.status, 422)

    const botRes = await handler(
      makePostRequest({ ...validMessage, website: 'https://spam.invalid' }),
    )
    assert.equal(botRes.status, 400)

    assert.equal(store.rows.length, 0)
    assert.equal(emailCalled, false)
  })

  await runTest('Edge Function keeps stored message when Resend fails and redacts API keys', async () => {
    const store = createInMemoryStore()
    const handler = contactHandlerMod.createContactRequestHandler({
      store,
      hashIp: async () => 'hash-ip',
      sendEmail: async () => ({
        ok: false,
        error: 'Unauthorized key re_live_1234567890abcdef rejected by provider',
      }),
      config: { notificationEmail: 'owner@example.com', senderEmail: 'noreply@example.com' },
    })

    const res = await handler(
      makePostRequest({ ...validMessage, idempotencyKey: 'key-retry-abcdef' }),
    )
    const body = await res.json()
    assert.equal(res.status, 201)
    assert.equal(body.ok, true)
    assert.equal(body.status, 'confirmed')
    assert.equal(body.notificationStatus, 'failed')
    assert.match(body.message, /saved safely/i)
    assert.equal(store.rows.length, 1)
    assert.equal(store.rows[0].notification_status, 'failed')
    assert.equal(store.rows[0].notification_attempts, 1)
    assert.equal(store.rows[0].notification_error.includes('re_live_'), false)
    assert.equal(body.message.includes('re_live_'), false)
  })

  await runTest('Edge Function deduplicates sent retries and retries failed notifications without duplicate rows', async () => {
    const store = createInMemoryStore()
    let sendCount = 0
    let shouldFail = true

    const handler = contactHandlerMod.createContactRequestHandler({
      store,
      hashIp: async () => 'hash-ip',
      sendEmail: async () => {
        sendCount += 1
        if (shouldFail) return { ok: false, error: 'Temporary 503' }
        return { ok: true, emailId: 're_ok_2' }
      },
      config: { notificationEmail: 'owner@example.com', senderEmail: 'noreply@example.com' },
    })

    const payload = { ...validMessage, idempotencyKey: 'key-idem-987654' }

    // 1st attempt: stored, email fails
    const r1 = await handler(makePostRequest(payload))
    assert.equal((await r1.json()).notificationStatus, 'failed')
    assert.equal(store.rows.length, 1)
    assert.equal(sendCount, 1)

    // 2nd attempt (retry): NO duplicate row, retries email and succeeds
    shouldFail = false
    const r2 = await handler(makePostRequest(payload))
    const b2 = await r2.json()
    assert.equal(r2.status, 200)
    assert.equal(b2.duplicate, true)
    assert.equal(b2.notificationStatus, 'sent')
    assert.equal(store.rows.length, 1)
    assert.equal(sendCount, 2)
    assert.equal(store.rows[0].notification_attempts, 2)

    // 3rd attempt (duplicate after sent): NO duplicate row, NO duplicate email
    const r3 = await handler(makePostRequest(payload))
    const b3 = await r3.json()
    assert.equal(r3.status, 200)
    assert.equal(b3.duplicate, true)
    assert.equal(b3.notificationStatus, 'sent')
    assert.equal(store.rows.length, 1)
    assert.equal(sendCount, 2)
  })

  await runTest('Edge Function enforces persistent DB IP-hash rate limit', async () => {
    const store = createInMemoryStore()
    const handler = contactHandlerMod.createContactRequestHandler({
      store,
      hashIp: async () => 'hash-same-ip',
      sendEmail: async () => ({ ok: true, emailId: 'ok' }),
      config: {
        notificationEmail: 'owner@example.com',
        senderEmail: 'noreply@example.com',
        rateLimitMaxPerWindow: 2,
        burstMaxPerWindow: 10,
      },
    })

    const r1 = await handler(makePostRequest({ ...validMessage, idempotencyKey: 'key-rate-000001' }))
    const r2 = await handler(makePostRequest({ ...validMessage, idempotencyKey: 'key-rate-000002' }))
    const r3 = await handler(makePostRequest({ ...validMessage, idempotencyKey: 'key-rate-000003' }))
    assert.equal(r1.status, 201)
    assert.equal(r2.status, 201)
    assert.equal(r3.status, 429)
    assert.equal(store.rows.length, 2)
  })

  await runTest('Edge Function stores message safely even if email secrets are missing', async () => {
    const store = createInMemoryStore()
    const handler = contactHandlerMod.createContactRequestHandler({
      store,
      hashIp: async () => 'h',
      sendEmail: async () => ({ ok: true, emailId: 'unused' }),
      config: { notificationEmail: undefined, senderEmail: undefined },
    })

    const res = await handler(makePostRequest(validMessage))
    const body = await res.json()
    assert.equal(res.status, 201)
    assert.equal(body.status, 'confirmed')
    assert.equal(body.notificationStatus, 'failed')
    assert.equal(store.rows.length, 1)
    assert.equal(store.rows[0].notification_status, 'failed')
  })
} finally {
  await server.close()
}

console.log(`\nSummary: ${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
