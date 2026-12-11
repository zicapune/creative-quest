/* =====================================================================
   ZICA CREATIVE QUEST — config.js   ← the ONLY file you edit on GitHub
   ---------------------------------------------------------------------
   Leave SUPABASE_URL empty  → the site runs in DEMO mode (works instantly,
                                nothing is saved, the OTP code is shown on screen).
   Fill both values          → LIVE mode (Supabase saves everything).

   Both values come from Supabase → Project Settings → API:
     SUPABASE_URL       "Project URL"            e.g. https://abcdxyz.supabase.co
     SUPABASE_ANON_KEY  "anon public" key, or the "Publishable" key (sb_publishable_…)
   The anon/publishable key is MEANT to be public. Never paste the service_role / secret key here.
   ===================================================================== */
window.CQ_CONFIG = {
  SUPABASE_URL: 'https://elrgbounsplqheblmvaa.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVscmdib3Vuc3BscWhlYmxtdmFhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI5NTQyNTIsImV4cCI6MjEwODUzMDI1Mn0.UsIiV3Fy1UajAPBcXrLPj3gMpPfck2DuvGZ9FJCNZ_o',
  FUNCTION_NAME: 'quest',
  FUNCTION_REGION: 'ap-south-1', // same region as the database (Mumbai)
  FUNCTION_URL: '',            // optional override (only for local testing)

  /* Defaults used instantly on page load (the live database Settings override them). */
  DEFAULTS: {
    title: 'ZICA Creative Quest',
    tagline: 'Your imagination. Your next level.',
    intro: 'Pick your level, answer 10 quick visual questions and unlock a surprise reward.',
    institute: 'ZICA Pune · Kothrud',
    logoUrl: 'assets/img/zica-logo-light.png',   // header logo (light text, for the dark page)
    avatarNameUrl: 'assets/img/avatar-hello.png',
    avatarContactUrl: 'assets/img/avatar-point.png',
    avatarCertUrl: 'assets/img/avatar-certificate.png',
    trophyUrl: '',
    bgImageUrl: '',
    courses: ['UI/UX Design', 'Game Art & Design', '3D Animation & VFX', 'Film Making & VFX', 'Motion Graphics & Editing', 'Graphic Design', 'Digital Design & Marketing', 'Product Visualisation & Ad Design', 'Architectural Design & Animation', 'Digital Photography', 'Creative Gen AI', 'Not sure yet'],
    countryCode: '91',
    totalQuestions: 10,         // per attempt, random from the chosen level (live value: total_questions setting)
    passMark: 6,                // correct answers needed to clear a level (live value: pass_mark setting)
    claimWhatsapp: '',          // institute WhatsApp for "Claim on WhatsApp" — set claim_whatsapp in Settings
    siteHomeUrl: '',            // main ZICA Pune website — set site_home_url in Settings
    education: ['Studying in 8th / 9th', 'Studying in 10th (SSC)', '10th passed', 'Studying in 11th / 12th (HSC)', '12th passed',
      'Diploma — pursuing', 'Diploma — completed', 'ITI', 'Graduation — pursuing', 'Graduate (BA / BCom / BSc / BCA / BE …)',
      'Post-graduate', 'Working professional', 'Other'],
    rewards: {
      basic: { title: 'Free pen tablet', for: '6-month to 1-year programmes' },
      intermediate: { title: 'Free Gen AI add-on', for: '1 to 2-year programmes' },
      pro: { title: 'Gen AI add-on + 1-month studio internship', for: '2 to 3-year programmes' }
    },
    requireName: true,
    marketingPreticked: true,   // updates checkbox starts ticked (they can untick)
    rewardText: 'Free introductory lessons in animation, VFX, gaming & design',
    eligibilityNote: '',
    privacyUrl: 'https://zicapune.github.io/creative-quest/privacy.html',
    contactLine: 'ZICA Pune, Kothrud',
    hasLanding: false,
    waAvailable: false,
    otpChannel: 'email',
    otpEnabled: false,          // 6-digit code step (needs Brevo) — dormant; live value comes from the otp_enabled setting
    googleLogin: true,          // "Continue with Google" (Supabase Auth Google provider)
    cert: {
      enabled: true,
      title: 'Certificate of Participation',
      presented: 'This certificate is proudly presented to',
      body: 'for taking part in the ZICA Creative Quest — a visual challenge across animation, VFX, gaming, design, fine arts and filmmaking.',
      showScore: false,
      theme: 'light',
      bgUrl: '', // optional background image; none by default
      logoUrl: 'assets/img/cert-logo.png',
      logo2Url: 'assets/img/cert-logo-2.png',
      logo3Url: 'assets/img/zmedia.png',
      rewards: [
        { level: 'basic', title: 'Free pen tablet', for: '6-month to 1-year programmes' },
        { level: 'intermediate', title: 'Free Gen AI add-on', for: '1 to 2-year programmes' },
        { level: 'pro', title: 'Gen AI add-on + 1-month studio internship', for: '2 to 3-year programmes' }
      ],
      terms: 'Valid with admission to a ZICA Pune Kothrud programme of 6 months or more (not modular courses). The reward depends on the programme you join and is given as per the offer live on the ZICA Pune website on the day of admission. Early-bird offers apply to everyone.',
      signatureUrl: 'assets/img/signature.png',
      signatoryName: 'Pallavi Shivarkar',
      signatoryTitle: 'Managing Director',
      instituteLine: 'ZICA Pune · Kothrud'
    }
  }
};
