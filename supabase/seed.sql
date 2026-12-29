-- ============================================================================
-- EXECUTABLE SEED FILE — Shruti Rohit Patil Portfolio
-- Grounded strictly in the verified resume details provided by the owner.
-- Safe & idempotent: can be re-run in the Supabase SQL Editor without duplicating rows.
--
-- Prerequisites:
--   Run the 3 migrations in supabase/migrations/ in order FIRST:
--     1. 20261229000001_initial_schema.sql
--     2. 20261229000002_rls_policies.sql
--     3. 20261229000003_storage_buckets.sql
--
-- Notes:
--   - Phone number is intentionally omitted from public.profiles for privacy.
--   - Year-only dates from the resume use Jan 1 (YYYY-01-01); the UI displays years only.
--   - profile_image, resume_url, and project image_url values point directly to the
--     verified public Supabase Storage URLs (all returning HTTP 200).
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. SITE ADMIN (links your Supabase Auth user UUID for admin write/read access)
-- ----------------------------------------------------------------------------
insert into public.site_admins (user_id)
values ('39227544-0900-49b4-9742-e3c17c80c673')
on conflict (user_id) do nothing;

-- ----------------------------------------------------------------------------
-- 2. PRIMARY PROFILE
-- ----------------------------------------------------------------------------
insert into public.profiles (
  name,
  title,
  bio,
  story,
  profile_image,
  email,
  resume_url,
  social_links,
  interests,
  development_journey,
  objectives,
  is_primary
)
values (
  'Shruti Rohit Patil',
  'Computer Engineering Undergraduate',
  'Computer Engineering undergraduate with strong Java and DBMS fundamentals and 60 hours of AWS Academy cloud architecture training, seeking Software Engineer roles. Experienced through projects in relational schema design, Java/MySQL application development and real-time computer vision.',
  'My project work connects relational database design, object-oriented Java application architecture, and real-time computer vision — turning foundational coursework into reliable, working software.',
  'https://cmrpyhgffcypqsweeznn.supabase.co/storage/v1/object/public/profile-images/shruti-patil%281%29.jpg',
  'shrutipatil220705@gmail.com',
  'https://cmrpyhgffcypqsweeznn.supabase.co/storage/v1/object/public/resume/Shruti_Patil_Resume_RegularFormat%20%282%29.pdf',
  '[
    {
      "label": "GitHub",
      "href": "https://github.com/shrutipatil07",
      "platform": "github"
    },
    {
      "label": "LinkedIn",
      "href": "https://linkedin.com/in/shruti-patil2207",
      "platform": "linkedin"
    }
  ]'::jsonb,
  array[
    'Software Engineering',
    'Relational Database Design',
    'Backend Development',
    'Cloud Architecture (AWS)',
    'Computer Vision',
    'Problem Solving'
  ],
  array[
    'Designed a normalized 10-table relational schema and SQL queries for a donor-recipient blood bank credit system.',
    'Built a modular React and Java resume builder using OOP, MVC architecture, JDBC/MySQL persistence, and automated PDF generation.',
    'Developed a real-time driver drowsiness detection Flask web application processing live webcam input at 10 Hz.',
    'Completed 60 hours of AWS Academy Cloud Architecting training covering scalable, reliable, and cost-efficient architectures.'
  ],
  array[
    'Seek Software Engineer roles applying strong Java, DBMS, and full-stack fundamentals.',
    'Contribute across relational schema design, backend logic, and reliable application delivery.',
    'Continue strengthening cloud architecture and problem-solving skills through hands-on building.'
  ],
  true
)
on conflict (is_primary) where is_primary = true do update
set
  name = excluded.name,
  title = excluded.title,
  bio = excluded.bio,
  story = excluded.story,
  profile_image = excluded.profile_image,
  email = excluded.email,
  resume_url = excluded.resume_url,
  social_links = excluded.social_links,
  interests = excluded.interests,
  development_journey = excluded.development_journey,
  objectives = excluded.objectives;

-- ----------------------------------------------------------------------------
-- 3. PROJECTS (exact 3 verified resume projects with real GitHub repos)
-- ----------------------------------------------------------------------------
insert into public.projects (
  slug,
  title,
  category,
  description,
  technologies,
  image_url,
  image_alt,
  github_url,
  live_url,
  featured,
  display_order
)
values
  (
    'blood-bank-management-system',
    'Blood Bank Management System',
    'Database System · 2023',
    'Designed a normalized 10-table relational schema modelling a donor-recipient credit system with foreign-key constraints for referential integrity. Developed SQL joins and aggregations to calculate credits and support rule-based blood requests and withdrawal tracking, verified with 15 seeded records.',
    array['SQL', 'DBMS', 'Relational Data Modelling'],
    'https://cmrpyhgffcypqsweeznn.supabase.co/storage/v1/object/public/project-images/bbm.jpeg',
    'Blood Bank Management System relational database project',
    'https://github.com/shrutipatil07/Blood-Bank-Management-System',
    null,
    true,
    1
  ),
  (
    'resume-builder-in-java',
    'Resume Builder Web Application',
    'Web Application · 2024',
    'Architected a React and Java application using OOP and MVC principles to separate validation, rendering, and persistence. Implemented JDBC/MySQL-backed persistence for profile management and version tracking with foreign-key relationships, plus reusable validation components and dynamic PDF generation across 3 resume formats.',
    array['Java', 'React', 'JDBC', 'MySQL', 'OOPs'],
    'https://cmrpyhgffcypqsweeznn.supabase.co/storage/v1/object/public/project-images/resumeBuilder.png',
    'Resume Builder Web Application built with React and Java',
    'https://github.com/shrutipatil07/ResumeBuilderInJava',
    null,
    true,
    2
  ),
  (
    'driver-drowsiness-detection-system',
    'Driver Drowsiness Detection Web Application',
    'Computer Vision Web Application · 2025',
    'Developed a real-time Flask web application processing live webcam input at 10 Hz and computing EAR/MAR metrics from facial landmarks to detect fatigue. Implemented adaptive per-user calibration (500-frame baseline) and persistent multi-profile state management.',
    array['Python', 'Flask', 'Computer Vision', 'ML Basics'],
    'https://cmrpyhgffcypqsweeznn.supabase.co/storage/v1/object/public/project-images/DriverDrowsinessDetection.jpg',
    'Driver Drowsiness Detection real-time Flask web application',
    'https://github.com/shrutipatil07/Driver-Drowsiness-Detection-System',
    null,
    true,
    3
  )
on conflict (slug) do update
set
  title = excluded.title,
  category = excluded.category,
  description = excluded.description,
  technologies = excluded.technologies,
  image_url = excluded.image_url,
  image_alt = excluded.image_alt,
  github_url = excluded.github_url,
  live_url = excluded.live_url,
  featured = excluded.featured,
  display_order = excluded.display_order;

-- ----------------------------------------------------------------------------
-- 4. SKILLS (mapped directly from resume Core Skills)
-- ----------------------------------------------------------------------------
insert into public.skills (name, category, display_order)
values
  -- Programming
  ('Java (Core)', 'Programming', 1),
  ('Python', 'Programming', 2),
  ('JavaScript', 'Programming', 3),

  -- Frontend
  ('HTML', 'Frontend', 1),
  ('CSS', 'Frontend', 2),
  ('React', 'Frontend', 3),

  -- Backend
  ('OOPs', 'Backend', 1),
  ('REST APIs', 'Backend', 2),
  ('JDBC', 'Backend', 3),
  ('Flask', 'Backend', 4),
  ('AWS Architecture', 'Backend', 5),

  -- Database
  ('SQL', 'Database', 1),
  ('MySQL', 'Database', 2),
  ('MS-SQL', 'Database', 3),
  ('Relational Data Modelling', 'Database', 4),
  ('DBMS', 'Database', 5),

  -- CS Fundamentals
  ('OOPs (Java)', 'CS Fundamentals', 1),
  ('Data Structures & Algorithms', 'CS Fundamentals', 2),
  ('DBMS', 'CS Fundamentals', 3),
  ('Computer Networks', 'CS Fundamentals', 4),
  ('Operating Systems', 'CS Fundamentals', 5),
  ('SDLC', 'CS Fundamentals', 6),
  ('ML Basics', 'CS Fundamentals', 7),

  -- Tools
  ('IntelliJ IDEA', 'Tools', 1),
  ('Visual Studio', 'Tools', 2),
  ('Google Colab', 'Tools', 3),
  ('MySQL Workbench', 'Tools', 4),
  ('MS-SQL', 'Tools', 5),
  ('Git', 'Tools', 6),
  ('GitHub', 'Tools', 7)
on conflict (category, name) do update
set display_order = excluded.display_order;

-- ----------------------------------------------------------------------------
-- 5. EDUCATION (3 verified entries; idempotent via WHERE NOT EXISTS)
-- ----------------------------------------------------------------------------
insert into public.education (
  institution,
  degree,
  field,
  start_date,
  end_date,
  description,
  achievements,
  display_order
)
select v.institution, v.degree, v.field, v.start_date, v.end_date, v.description, v.achievements, v.display_order
from (
  values
    (
      'NMIMS Mukesh Patel School of Technology, Management and Engineering',
      'B.Tech',
      'Computer Engineering',
      date '2023-01-01',
      date '2027-01-01',
      'Pursuing B.Tech in Computer Engineering with a CGPA of 8.30 / 10.00.',
      array[
        'CGPA: 8.30 / 10.00',
        'Completed 60 hours of AWS Academy Graduate — Cloud Architecting training (Sep 2026).',
        'Built project work spanning relational database design, Java/React web apps, and computer vision.'
      ],
      1
    ),
    (
      'Swami Vivekanand Junior College, Shirpur',
      'Higher Secondary Certificate (HSC)',
      null,
      date '2023-01-01',
      date '2023-01-01',
      'Completed Higher Secondary Certificate with 80.67%.',
      array['HSC: 80.67%'],
      2
    ),
    (
      'R.C. Patel English Medium Secondary School, Shirpur',
      'Secondary School Certificate (SSC)',
      null,
      date '2021-01-01',
      date '2021-01-01',
      'Completed Secondary School Certificate with 96.00%.',
      array['SSC: 96.00%'],
      3
    )
) as v (institution, degree, field, start_date, end_date, description, achievements, display_order)
where not exists (
  select 1
  from public.education e
  where e.institution = v.institution
    and e.degree = v.degree
);

-- ----------------------------------------------------------------------------
-- 6. EXPERIENCE, ACHIEVEMENTS & CERTIFICATIONS
--    No fictional employment history — accurately records independent projects,
--    verified coding achievements, certifications, and hackathons.
-- ----------------------------------------------------------------------------
insert into public.experience (
  organization,
  role,
  start_date,
  end_date,
  description,
  responsibilities,
  achievements,
  display_order
)
select
  'Independent & Academic Projects',
  'Student Software Developer',
  date '2023-01-01',
  null,
  'Designed and built academic and independent software projects spanning normalized relational databases, Java/React MVC web applications, and real-time computer vision.',
  array[
    'Designed a normalized 10-table relational schema and SQL credit-calculation queries for a Blood Bank Management System.',
    'Architected a Resume Builder web application using Java, React, OOP, MVC, JDBC/MySQL persistence, and automated PDF generation.',
    'Developed a Flask-based Driver Drowsiness Detection application processing live webcam input at 10 Hz with adaptive per-user calibration.'
  ],
  array[
    'HackerRank Badges — Java, SQL, Python (https://www.hackerrank.com/profile/shrutipatil22071)',
    'Active problem-solver on LeetCode (https://leetcode.com/medal/?showImg=0&id=10617668&isLevel=false)'
  ],
  1
where not exists (
  select 1
  from public.experience
  where organization = 'Independent & Academic Projects'
    and role = 'Student Software Developer'
);

insert into public.experience_certifications (experience_id, title, url, display_order)
select e.id, c.title, c.url, c.display_order
from public.experience e
cross join (
  values
    (
      'AWS Academy Graduate — Cloud Architecting (60 hours, Sep 2026)',
      'https://www.credly.com/go/2HnikXHi',
      1
    ),
    (
      'Managing Projects with AI — AI CERTs (Coursera, Sep 2026)',
      'https://coursera.org/verify/JLSB8NQDAQ00',
      2
    ),
    (
      'Google AI Essentials (Coursera)',
      'https://www.coursera.org/account/accomplishments/specialization/certificate/0GUKL5ZC12OO',
      3
    ),
    (
      'HackerRank — SQL (Basic)',
      'https://www.hackerrank.com/certificates/a02eb8de72da',
      4
    ),
    (
      'NMIMS Tech Fiesta Hackathon 2025 — NMIMS Hyderabad',
      'https://drive.google.com/file/d/1yeOCl5UaVuxYDFbyW7GG0OhXgHTK2v8u/view?usp=drive_link',
      5
    ),
    (
      'Yugantar Inter Institution Hackathon — SVKM’s NMIMS MPSTME, Shirpur',
      'https://drive.google.com/file/d/1MjBG6O3dlWKXOtKBN4pXJ-EnOhohlyQg/view?usp=drive_link',
      6
    )
) as c (title, url, display_order)
where e.organization = 'Independent & Academic Projects'
  and e.role = 'Student Software Developer'
on conflict (experience_id, title) do update
set
  url = excluded.url,
  display_order = excluded.display_order;

commit;
