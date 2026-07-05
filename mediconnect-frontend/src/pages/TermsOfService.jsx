import { Link } from 'react-router-dom'
import { Stethoscope, ArrowLeft, Shield, FileText, Users, AlertCircle, CreditCard, Lock, Mail, Phone } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { Sun, Moon } from 'lucide-react'

const Section = ({ id, icon: Icon, title, children }) => (
  <section id={id} className="mb-10">
    <div className="flex items-center gap-3 mb-4">
      <div className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center flex-shrink-0">
        <Icon size={18} className="text-teal-600 dark:text-teal-400" />
      </div>
      <h2 className="text-xl font-display text-slate-900 dark:text-white">{title}</h2>
    </div>
    <div className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed space-y-3 pl-12">
      {children}
    </div>
  </section>
)

export default function TermsOfService() {
  const { dark, toggle } = useTheme()

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center">
                <Stethoscope size={14} className="text-white" />
              </div>
              <span className="font-display text-lg text-slate-900 dark:text-white">MediConnect</span>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              {dark ? <Sun size={16} className="text-slate-500" /> : <Moon size={16} className="text-slate-500" />}
            </button>
            <Link to="/register" className="btn-primary text-xs py-1.5 px-3">Sign Up</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-10">

        {/* Back button */}
        <Link to="/register" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-teal-600 mb-8 transition-colors">
          <ArrowLeft size={15} />
          Back to Sign Up
        </Link>

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center">
              <FileText size={24} className="text-teal-600" />
            </div>
            <div>
              <h1 className="text-3xl font-display text-slate-900 dark:text-white">Terms of Service</h1>
              <p className="text-sm text-slate-400">Last updated: January 1, 2025</p>
            </div>
          </div>
          <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl">
            <div className="flex items-start gap-2">
              <AlertCircle size={16} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800 dark:text-amber-300">
                Please read these terms carefully before using MediConnect. By creating an account, you agree to be bound by these terms.
              </p>
            </div>
          </div>
        </div>

        {/* Table of Contents */}
        <div className="card p-5 mb-10">
          <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-3 text-sm">Table of Contents</h3>
          <div className="grid sm:grid-cols-2 gap-1">
            {[
              ['#acceptance',     '1. Acceptance of Terms'           ],
              ['#services',       '2. Description of Services'       ],
              ['#eligibility',    '3. Eligibility'                   ],
              ['#accounts',       '4. User Accounts'                 ],
              ['#medical',        '5. Medical Disclaimer'            ],
              ['#payments',       '6. Payments & Refunds'            ],
              ['#privacy',        '7. Privacy'                       ],
              ['#conduct',        '8. User Conduct'                  ],
              ['#intellectual',   '9. Intellectual Property'         ],
              ['#termination',    '10. Termination'                  ],
              ['#liability',      '11. Limitation of Liability'      ],
              ['#contact-terms',  '12. Contact Us'                   ],
            ].map(([href, label]) => (
              <a key={href} href={href}
                className="text-sm text-teal-600 dark:text-teal-400 hover:underline py-0.5">
                {label}
              </a>
            ))}
          </div>
        </div>

        {/* Sections */}
        <Section id="acceptance" icon={Shield} title="1. Acceptance of Terms">
          <p>
            By accessing or using MediConnect ("the Platform"), you agree to be legally bound by these Terms of Service ("Terms"). If you do not agree to these Terms, please do not use the Platform.
          </p>
          <p>
            These Terms apply to all users of the Platform, including patients, doctors, and administrators. We reserve the right to update these Terms at any time. Continued use of the Platform after changes constitutes acceptance of the new Terms.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="services" icon={FileText} title="2. Description of Services">
          <p>MediConnect provides the following services:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Online appointment booking with verified doctors</li>
            <li>Video consultations between patients and doctors</li>
            <li>AI-powered symptom checking (informational only)</li>
            <li>Digital prescription management</li>
            <li>Secure messaging between patients and doctors</li>
            <li>Health record management</li>
            <li>Payment processing for medical consultations</li>
          </ul>
          <p className="mt-3">
            MediConnect is a technology platform that connects patients with healthcare providers. We are not a healthcare provider and do not provide medical services directly.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="eligibility" icon={Users} title="3. Eligibility">
          <p>To use MediConnect, you must:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Be at least 18 years of age (or have parental consent)</li>
            <li>Provide accurate and complete registration information</li>
            <li>Have the legal capacity to enter into binding agreements</li>
            <li>Not be prohibited from using the services under applicable law</li>
          </ul>
          <p className="mt-3">
            Doctors registering on the Platform must hold valid medical licenses and provide accurate verification documents. MediConnect reserves the right to verify all doctor registrations and reject applications that do not meet our standards.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="accounts" icon={Lock} title="4. User Accounts">
          <p>When creating an account on MediConnect, you agree to:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Provide accurate, current, and complete information</li>
            <li>Maintain and update your information to keep it accurate</li>
            <li>Maintain the security and confidentiality of your password</li>
            <li>Accept responsibility for all activities under your account</li>
            <li>Notify us immediately of any unauthorized account access</li>
          </ul>
          <p className="mt-3">
            MediConnect reserves the right to suspend or terminate accounts that violate these Terms, provide false information, or engage in fraudulent activity.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="medical" icon={AlertCircle} title="5. Medical Disclaimer">
          <div className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-xl">
            <p className="font-semibold text-rose-800 dark:text-rose-300 mb-2">Important Medical Disclaimer</p>
            <p className="text-rose-700 dark:text-rose-400">
              MediConnect is NOT a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or qualified health provider with any questions you may have regarding a medical condition.
            </p>
          </div>
          <p className="mt-3">Specifically:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>The AI symptom checker is for informational purposes only and is not a medical diagnosis</li>
            <li>Online consultations supplement but do not replace in-person care for serious conditions</li>
            <li>In case of a medical emergency, call your local emergency services immediately</li>
            <li>MediConnect does not guarantee the accuracy of information provided by doctors on the platform</li>
            <li>Treatment decisions should always be made in consultation with qualified healthcare professionals</li>
          </ul>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="payments" icon={CreditCard} title="6. Payments & Refunds">
          <p>Payment terms for MediConnect services:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>All consultation fees are displayed clearly before booking</li>
            <li>Payments are processed securely through Stripe or Razorpay</li>
            <li>MediConnect does not store your payment card details</li>
            <li>All prices are inclusive of applicable taxes</li>
          </ul>
          <p className="mt-3 font-medium text-slate-700 dark:text-slate-300">Refund Policy:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Full refund if appointment is cancelled 24 hours before the scheduled time</li>
            <li>50% refund if cancelled within 24 hours of the appointment</li>
            <li>No refund for completed consultations</li>
            <li>Full refund if the doctor cancels or fails to attend</li>
            <li>Refunds are processed within 5–7 business days</li>
          </ul>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="privacy" icon={Shield} title="7. Privacy">
          <p>
            Your privacy is important to us. Our collection and use of personal information is governed by our{' '}
            <Link to="/privacy-policy" className="text-teal-600 hover:underline font-medium">Privacy Policy</Link>,
            which is incorporated into these Terms by reference.
          </p>
          <p>
            By using MediConnect, you consent to the collection, use, and sharing of your information as described in our Privacy Policy.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="conduct" icon={Users} title="8. User Conduct">
          <p>You agree NOT to use MediConnect to:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Upload false, misleading, or fraudulent medical information</li>
            <li>Impersonate any person or entity</li>
            <li>Harass, abuse, or harm other users</li>
            <li>Attempt to gain unauthorized access to other accounts</li>
            <li>Use the platform for any illegal purpose</li>
            <li>Submit fake reviews or ratings</li>
            <li>Share your account credentials with others</li>
            <li>Use automated systems to scrape data from the platform</li>
          </ul>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="intellectual" icon={FileText} title="9. Intellectual Property">
          <p>
            All content on MediConnect — including text, graphics, logos, icons, images, and software — is the property of MediConnect and protected by applicable intellectual property laws.
          </p>
          <p>
            You may not reproduce, distribute, modify, or create derivative works without our express written permission.
          </p>
          <p>
            By submitting content (reviews, profile information, etc.) to the Platform, you grant MediConnect a non-exclusive, royalty-free license to use, display, and distribute such content.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="termination" icon={AlertCircle} title="10. Termination">
          <p>
            MediConnect may suspend or terminate your account at any time, with or without notice, for any reason including violation of these Terms.
          </p>
          <p>
            You may terminate your account at any time by contacting us at{' '}
            <a href="mailto:support@mediconnect.health" className="text-teal-600 hover:underline">
              support@mediconnect.health
            </a>.
          </p>
          <p>
            Upon termination, your right to use the Platform will immediately cease. All provisions of these Terms which by their nature should survive termination shall survive.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="liability" icon={Shield} title="11. Limitation of Liability">
          <p>
            To the maximum extent permitted by applicable law, MediConnect shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Platform.
          </p>
          <p>
            MediConnect's total liability for any claim arising from these Terms or your use of the Platform shall not exceed the amount you paid to MediConnect in the 12 months preceding the claim.
          </p>
          <p>
            MediConnect is not liable for the actions, advice, or conduct of any healthcare provider listed on the Platform.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="contact-terms" icon={Mail} title="12. Contact Us">
          <p>For questions about these Terms of Service, please contact us:</p>
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-2">
              <Mail size={14} className="text-teal-600" />
              <a href="mailto:legal@mediconnect.health" className="text-teal-600 hover:underline">
                legal@mediconnect.health
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={14} className="text-teal-600" />
              <span>+91 1800-MEDI-CON</span>
            </div>
          </div>
        </Section>

        {/* Footer */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-8 mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400">© 2025 MediConnect. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/privacy-policy" className="text-xs text-teal-600 hover:underline">Privacy Policy</Link>
            <Link to="/register"       className="text-xs text-teal-600 hover:underline">Sign Up</Link>
            <Link to="/login"          className="text-xs text-teal-600 hover:underline">Login</Link>
          </div>
        </div>

      </div>
    </div>
  )
}