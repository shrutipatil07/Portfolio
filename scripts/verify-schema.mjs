import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const migrationsDir = path.resolve('supabase/migrations')
const schemaSql = fs.readFileSync(
  path.join(migrationsDir, '20261229000001_initial_schema.sql'),
  'utf8',
)
const rlsSql = fs.readFileSync(
  path.join(migrationsDir, '20261229000002_rls_policies.sql'),
  'utf8',
)
const storageSql = fs.readFileSync(
  path.join(migrationsDir, '20261229000003_storage_buckets.sql'),
  'utf8',
)
const notificationsSql = fs.readFileSync(
  path.join(migrationsDir, '20261229000004_message_notifications.sql'),
  'utf8',
)

let passed = 0
let failed = 0

async function check(name, fn) {
  try {
    await fn()
    passed += 1
    console.log(`PASS  ${name}`)
  } catch (error) {
    failed += 1
    console.error(`FAIL  ${name}`)
    console.error(`      ${error instanceof Error ? error.message : String(error)}`)
  }
}

function stripSqlCommentsAndStrings(sql) {
  return sql
    .replace(/--.*$/gm, '')
    .replace(/\$\$[\s\S]*?\$\$/g, '$$BODY$$')
    .replace(/'(?:''|[^'])*'/g, "''")
}

function checkBalancedParens(sql) {
  const clean = stripSqlCommentsAndStrings(sql)
  let depth = 0
  for (const ch of clean) {
    if (ch === '(') depth += 1
    else if (ch === ')') depth -= 1
    assert.ok(depth >= 0, 'Found unmatched closing parenthesis')
  }
  assert.equal(depth, 0, 'Found unmatched opening parenthesis')
}

const server = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
})

try {
  const supabaseMod = await server.ssrLoadModule('/src/lib/supabase/client.ts')
  const validationMod = await server.ssrLoadModule('/src/lib/validations/contact.schema.ts')

  await check('all SQL migrations have balanced parentheses and end with semicolons', () => {
    for (const [label, sql] of [
      ['initial_schema', schemaSql],
      ['rls_policies', rlsSql],
      ['storage_buckets', storageSql],
      ['message_notifications', notificationsSql],
    ]) {
      checkBalancedParens(sql)
      assert.ok(stripSqlCommentsAndStrings(sql).trim().endsWith(';'), `${label} missing trailing semicolon`)
    }
  })

  await check('no destructive table drops or truncates exist in migrations', () => {
    const combined = [schemaSql, rlsSql, storageSql, notificationsSql].join('\n').toLowerCase()
    assert.equal(/\bdrop\s+table\b/.test(combined), false)
    assert.equal(/\btruncate\s+table\b|\btruncate\b/.test(combined), false)
    assert.equal(/\bdelete\s+from\b/.test(combined), false)
  })

  await check('every table in SUPABASE_TABLES exists in initial_schema and enables RLS', () => {
    for (const table of Object.values(supabaseMod.SUPABASE_TABLES)) {
      const createPattern = new RegExp(`create\\s+table\\s+if\\s+not\\s+exists\\s+public\\.${table}\\b`, 'i')
      const rlsPattern = new RegExp(`alter\\s+table\\s+public\\.${table}\\s+enable\\s+row\\s+level\\s+security;`, 'i')
      assert.ok(createPattern.test(schemaSql), `Missing CREATE TABLE for public.${table}`)
      assert.ok(rlsPattern.test(rlsSql), `Missing ENABLE ROW LEVEL SECURITY for public.${table}`)
    }
  })

  await check('site_admins exposes zero policies to anon/authenticated roles', () => {
    assert.equal(/on\s+public\.site_admins\b/i.test(rlsSql), false)
    assert.ok(/revoke\s+all\s+on\s+table\s+public\.site_admins\s+from\s+anon,\s*authenticated;/i.test(rlsSql))
  })

  await check('messages denies anon SELECT, UPDATE, and DELETE', () => {
    assert.match(rlsSql, /revoke\s+all\s+on\s+table\s+public\.messages\s+from\s+anon,\s*authenticated;/i)
    assert.match(rlsSql, /grant\s+insert\s+on\s+table\s+public\.messages\s+to\s+anon,\s*authenticated;/i)
    assert.equal(/grant\s+[^;]*\bselect\b[^;]*on\s+table\s+public\.messages\s+to\s+[^;]*\banon\b/i.test(rlsSql), false)
    assert.equal(/grant\s+[^;]*\bupdate\b[^;]*on\s+table\s+public\.messages/i.test(rlsSql), false)
    assert.equal(/grant\s+[^;]*\bdelete\b[^;]*on\s+table\s+public\.messages\s+to\s+[^;]*\banon\b/i.test(rlsSql), false)
    assert.match(rlsSql, /create\s+policy\s+messages_admin_read[\s\S]*?to\s+authenticated[\s\S]*?using\s*\(public\.is_admin\(\)\)/i)
  })

  await check('messages CHECK constraints mirror Zod CONTACT_FIELD_LIMITS', () => {
    const limits = validationMod.CONTACT_FIELD_LIMITS
    assert.ok(schemaSql.includes(`char_length(btrim(sender_name)) between ${limits.nameMin} and ${limits.nameMax}`))
    assert.ok(schemaSql.includes(`char_length(btrim(email)) <= ${limits.emailMax}`))
    assert.ok(schemaSql.includes(`char_length(btrim(subject)) between ${limits.subjectMin} and ${limits.subjectMax}`))
    assert.ok(schemaSql.includes(`char_length(btrim(message)) between ${limits.messageMin} and ${limits.messageMax}`))
  })

  await check('all public portfolio tables restrict writes to public.is_admin()', () => {
    const publicTables = [
      'profiles',
      'projects',
      'skills',
      'education',
      'experience',
      'experience_certifications',
    ]
    for (const table of publicTables) {
      for (const action of ['insert', 'update', 'delete']) {
        const pattern = new RegExp(
          `create\\s+policy\\s+${table}_admin_${action}[\\s\\S]*?to\\s+authenticated[\\s\\S]*?public\\.is_admin\\(\\)`,
          'i',
        )
        assert.ok(pattern.test(rlsSql), `Missing admin-gated ${action} policy for ${table}`)
      }
    }
  })

  await check('all SUPABASE_BUCKETS are configured with MIME limits, size limits, and admin-only writes', () => {
    for (const bucket of Object.values(supabaseMod.SUPABASE_BUCKETS)) {
      assert.ok(storageSql.includes(`'${bucket}'`), `Bucket '${bucket}' missing from storage migration`)
    }
    assert.match(storageSql, /file_size_limit/i)
    assert.match(storageSql, /allowed_mime_types/i)
    assert.match(storageSql, /portfolio_media_admin_insert[\s\S]*?public\.is_admin\(\)/i)
    assert.match(storageSql, /portfolio_media_admin_update[\s\S]*?public\.is_admin\(\)/i)
    assert.match(storageSql, /portfolio_media_admin_delete[\s\S]*?public\.is_admin\(\)/i)
  })

  await check('message_notifications migration tracks status, enforces idempotency, and restricts anon insert columns', () => {
    assert.match(notificationsSql, /add\s+column\s+if\s+not\s+exists\s+idempotency_key\s+text/i)
    assert.match(notificationsSql, /add\s+column\s+if\s+not\s+exists\s+notification_status\s+text/i)
    assert.match(notificationsSql, /add\s+column\s+if\s+not\s+exists\s+notification_attempts\s+integer/i)
    assert.match(notificationsSql, /add\s+column\s+if\s+not\s+exists\s+notification_error\s+text/i)
    assert.match(notificationsSql, /add\s+column\s+if\s+not\s+exists\s+resend_email_id\s+text/i)
    assert.match(notificationsSql, /add\s+column\s+if\s+not\s+exists\s+notified_at\s+timestamptz/i)
    assert.match(notificationsSql, /create\s+unique\s+index\s+if\s+not\s+exists\s+messages_idempotency_key_idx/i)
    assert.match(notificationsSql, /revoke\s+insert\s+on\s+table\s+public\.messages\s+from\s+anon,\s*authenticated;/i)
    assert.match(notificationsSql, /grant\s+insert\s*\(\s*sender_name,\s*email,\s*subject,\s*message\s*\)\s+on\s+table\s+public\.messages\s+to\s+anon,\s*authenticated;/i)
  })

  await check('no privileged keys or secrets appear in migrations or seed template', () => {
    const seedSql = fs.readFileSync(path.resolve('supabase/seed.sql'), 'utf8')
    const combined = [schemaSql, rlsSql, storageSql, notificationsSql, seedSql].join('\n')
    assert.equal(/eyJ[A-Za-z0-9_-]{20,}/.test(combined), false)
    assert.equal(/postgres:\/\//i.test(combined), false)
  })
} finally {
  await server.close()
}

console.log(`\nSchema verification summary: ${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
