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
} finally {
  await server.close()
}

console.log(`\nSummary: ${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
