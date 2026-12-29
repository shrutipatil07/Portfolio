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
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
})

try {
  const errorsMod = await server.ssrLoadModule('/src/lib/errors.ts')
  const validationMod = await server.ssrLoadModule('/src/lib/validations/contact.schema.ts')
  const apiClientMod = await server.ssrLoadModule('/src/services/api/client.ts')
  const supabaseMod = await server.ssrLoadModule('/src/lib/supabase/client.ts')
  const profileService = await server.ssrLoadModule('/src/services/profile.service.ts')
  const projectsService = await server.ssrLoadModule('/src/services/projects.service.ts')
  const skillsService = await server.ssrLoadModule('/src/services/skills.service.ts')
  const educationService = await server.ssrLoadModule('/src/services/education.service.ts')
  const experienceService = await server.ssrLoadModule('/src/services/experience.service.ts')
  const contactService = await server.ssrLoadModule('/src/services/contact.service.ts')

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

  await runTest('assertNonEmpty throws EMPTY_RESPONSE on null/undefined', () => {
    assert.throws(
      () => errorsMod.assertNonEmpty(null),
      (err) => errorsMod.isAppError(err) && err.code === 'EMPTY_RESPONSE',
    )
    assert.equal(errorsMod.assertNonEmpty('ok'), 'ok')
  })

  // --- Contact validation ---
  await runTest('validateContactInput accepts and trims valid values', () => {
    const result = validationMod.validateContactInput(validMessage)
    assert.equal(result.success, true)
    assert.equal(result.data.name, 'Aarav Mehta')
    assert.equal(result.data.email, 'aarav@example.com')
    assert.equal(result.data.subject, 'Internship inquiry')
  })

  await runTest('validateContactInput rejects empty required fields', () => {
    const result = validationMod.validateContactInput({ name: ' ', email: '', subject: '', message: '' })
    assert.equal(result.success, false)
    assert.ok(result.fieldErrors.name)
    assert.ok(result.fieldErrors.email)
    assert.ok(result.fieldErrors.subject)
    assert.ok(result.fieldErrors.message)
  })

  await runTest('validateContactInput rejects invalid email and short message', () => {
    const result = validationMod.validateContactInput({
      name: 'Ab',
      email: 'not-an-email',
      subject: 'Hi!',
      message: 'Too short',
    })
    assert.equal(result.success, false)
    assert.equal(result.fieldErrors.name, undefined)
    assert.equal(result.fieldErrors.subject, undefined)
    assert.match(result.fieldErrors.email, /valid email/i)
    assert.match(result.fieldErrors.message, /20 characters/i)
  })

  await runTest('validateContactInput enforces max length limits', () => {
    const result = validationMod.validateContactInput({
      name: 'a'.repeat(81),
      email: `${'a'.repeat(250)}@b.com`,
      subject: 's'.repeat(121),
      message: 'm'.repeat(2001),
    })
    assert.equal(result.success, false)
    assert.ok(result.fieldErrors.name)
    assert.ok(result.fieldErrors.email)
    assert.ok(result.fieldErrors.subject)
    assert.ok(result.fieldErrors.message)
  })

  // --- API client ---
  await runTest('isSafeEndpointUrl enforces safe protocols', () => {
    assert.equal(apiClientMod.isSafeEndpointUrl('/api/contact'), true)
    assert.equal(apiClientMod.isSafeEndpointUrl('https://example.com/contact'), true)
    assert.equal(apiClientMod.isSafeEndpointUrl('http://localhost:3000/contact'), true)
    assert.equal(apiClientMod.isSafeEndpointUrl('http://example.com/contact'), false)
    assert.equal(apiClientMod.isSafeEndpointUrl('javascript:alert(1)'), false)
    assert.equal(apiClientMod.isSafeEndpointUrl('//evil.com/contact'), false)
  })

  await runTest('requestJson rejects empty JSON body with EMPTY_RESPONSE', async () => {
    const restore = mockFetch(async () => new Response('', { status: 200 }))
    try {
      await assert.rejects(
        () => apiClientMod.requestJson('https://example.com/data'),
        (err) => errorsMod.isAppError(err) && err.code === 'EMPTY_RESPONSE',
      )
    } finally {
      restore()
    }
  })

  await runTest('requestJson maps HTTP 500 without leaking raw server body', async () => {
    const restore = mockFetch(
      async () => new Response('Internal DB trace secret_key=xyz', { status: 500 }),
    )
    try {
      await assert.rejects(
        () => apiClientMod.requestJson('https://example.com/data'),
        (err) =>
          errorsMod.isAppError(err) &&
          err.code === 'REQUEST_FAILED' &&
          err.status === 500 &&
          !err.userMessage.includes('secret_key'),
      )
    } finally {
      restore()
    }
  })

  await runTest('requestJson handles HTTP 204 cleanly as null', async () => {
    const restore = mockFetch(async () => new Response(null, { status: 204 }))
    try {
      const result = await apiClientMod.requestJson('https://example.com/data', { method: 'POST' })
      assert.equal(result, null)
    } finally {
      restore()
    }
  })

  await runTest('requestJson rejects invalid JSON payload', async () => {
    const restore = mockFetch(async () => new Response('{not json', { status: 200 }))
    try {
      await assert.rejects(
        () => apiClientMod.requestJson('https://example.com/data'),
        (err) => errorsMod.isAppError(err) && err.code === 'REQUEST_FAILED',
      )
    } finally {
      restore()
    }
  })

  await runTest('requestJson maps timeout to TIMEOUT_ERROR', async () => {
    const restore = mockFetch(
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

  // --- Supabase preparation ---
  await runTest('Supabase module is unconfigured and never fabricates a client', () => {
    assert.equal(supabaseMod.isSupabaseConfigured(), false)
    assert.throws(
      () => supabaseMod.getSupabaseClient(),
      (err) => errorsMod.isAppError(err) && err.code === 'CONFIGURATION_ERROR',
    )
  })

  // --- Domain services ---
  await runTest('getProfile and getSocialLinks return valid profile data', async () => {
    const profile = await profileService.getProfile()
    const links = await profileService.getSocialLinks()
    assert.ok(profile.name)
    assert.ok(Array.isArray(links) && links.length > 0)
  })

  await runTest('getProjects, getFeaturedProjects, and getProjectById work as expected', async () => {
    const all = await projectsService.getProjects()
    assert.equal(all.length, 3)

    const featured = await projectsService.getFeaturedProjects(2)
    assert.equal(featured.length, 2)
    assert.equal(featured[0].featured, true)

    const found = await projectsService.getProjectById('blood-bank-management-system')
    assert.equal(found.id, 'blood-bank-management-system')

    await assert.rejects(
      () => projectsService.getProjectById('   '),
      (err) => errorsMod.isAppError(err) && err.code === 'VALIDATION_ERROR',
    )

    await assert.rejects(
      () => projectsService.getProjectById('does-not-exist'),
      (err) => errorsMod.isAppError(err) && err.code === 'NOT_FOUND',
    )
  })

  await runTest('domain services honor pre-aborted AbortSignal', async () => {
    const controller = new AbortController()
    controller.abort()
    await assert.rejects(
      () => skillsService.getSkills({ signal: controller.signal }),
      (err) => errorsMod.isAbortError(err),
    )
    await assert.rejects(
      () => educationService.getEducation({ signal: controller.signal }),
      (err) => errorsMod.isAbortError(err),
    )
    await assert.rejects(
      () => experienceService.getExperience({ signal: controller.signal }),
      (err) => errorsMod.isAbortError(err),
    )
  })

  await runTest('getSkills, getEducation, getExperience return non-empty arrays', async () => {
    assert.ok((await skillsService.getSkills()).length >= 5)
    assert.ok((await educationService.getEducation()).length >= 1)
    assert.ok((await experienceService.getExperience()).length >= 1)
  })

  // --- Contact service ---
  await runTest('submitContactMessage rejects invalid input before network call', async () => {
    let fetchCalled = false
    const restore = mockFetch(async () => {
      fetchCalled = true
      return new Response(JSON.stringify({ ok: true }), { status: 200 })
    })
    try {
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
    assert.equal(contactService.isContactDeliveryConfigured(), false)
    await assert.rejects(
      () => contactService.submitContactMessage(validMessage),
      (err) => errorsMod.isAppError(err) && err.code === 'CONFIGURATION_ERROR',
    )
  })

  await runTest('submitContactMessage rejects unconfirmed JSON response', async () => {
    const restore = mockFetch(async () => new Response(JSON.stringify({ ok: false }), { status: 200 }))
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
  })

  await runTest('submitContactMessage returns confirmed status only on explicit 2xx confirmation', async () => {
    const restore = mockFetch(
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
      assert.equal(result.submittedAt, '2026-12-29T05:00:00Z')
      assert.equal(result.message, 'Saved.')
    } finally {
      restore()
    }
  })
} finally {
  await server.close()
}

console.log(`\nSummary: ${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
