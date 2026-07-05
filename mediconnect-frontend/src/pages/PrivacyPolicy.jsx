import { Link } from 'react-router-dom'
import { Stethoscope, ArrowLeft, Shield, Database, Eye, Lock, Bell, Trash2, Mail, Globe, Server } from 'lucide-react'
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

export default function PrivacyPolicy() {
  const { dark, toggle } = useTheme()

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center">
              <Stethoscope size={14} className="text-white" />
            </div>
            <span className="font-display text-lg text-slate-900 dark:text-white">MediConnect</span>
          </Link>
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
              {dark ? <Sun size={16} className="text-slate-500" /> : <Moon size={16} className="text-slate-500" />}
            </button>
            <Link to="/register" className="btn-primary text-xs py-1.5 px-3">Sign Up</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-10">

        <Link to="/register" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-teal-600 mb-8 transition-colors">
          <ArrowLeft size={15} />
          Back to Sign Up
        </Link>

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center">
              <Shield size={24} className="text-teal-600" />
            </div>
            <div>
              <h1 className="text-3xl font-display text-slate-900 dark:text-white">Privacy Policy</h1>
              <p className="text-sm text-slate-400">Last updated: January 1, 2025</p>
            </div>
          </div>
          <div className="p-4 bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 rounded-xl">
            <p className="text-sm text-teal-800 dark:text-teal-300">
              At MediConnect, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform.
            </p>
          </div>
        </div>

        {/* Table of Contents */}
        <div className="card p-5 mb-10">
          <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-3 text-sm">Table of Contents</h3>
          <div className="grid sm:grid-cols-2 gap-1">
            {[
              ['#what-we-collect',   '1. Information We Collect'    ],
              ['#how-we-use',        '2. How We Use Your Information'],
              ['#sharing',           '3. Sharing of Information'    ],
              ['#health-data',       '4. Health Data Protection'    ],
              ['#cookies',           '5. Cookies & Tracking'        ],
              ['#data-retention',    '6. Data Retention'            ],
              ['#security',          '7. Data Security'             ],
              ['#your-rights',       '8. Your Rights'               ],
              ['#children',          '9. Children\'s Privacy'       ],
              ['#international',     '10. International Transfers'  ],
              ['#changes',           '11. Changes to This Policy'   ],
              ['#contact-privacy',   '12. Contact Us'               ],
            ].map(([href, label]) => (
              <a key={href} href={href}
                className="text-sm text-teal-600 dark:text-teal-400 hover:underline py-0.5">
                {label}
              </a>
            ))}
          </div>
        </div>

        <Section id="what-we-collect" icon={Database} title="1. Information We Collect">
          <p className="font-medium text-slate-700 dark:text-slate-300">Information you provide directly:</p>
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>Name, email address, phone number</li>
            <li>Date of birth and gender</li>
            <li>Profile photo (optional)</li>
            <li>Medical history, symptoms, allergies, blood group</li>
            <li>Payment information (processed securely — not stored by us)</li>
            <li>Messages and chat content with doctors</li>
            <li>Reviews and ratings</li>
          </ul>
          <p className="font-medium text-slate-700 dark:text-slate-300 mt-3">Information collected automatically:</p>
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>IP address and browser type</li>
            <li>Device information and operating system</li>
            <li>Pages visited and time spent on the platform</li>
            <li>Appointment history and usage patterns</li>
            <li>Log data and error reports</li>
          </ul>
          <p className="font-medium text-slate-700 dark:text-slate-300 mt-3">For doctors, we additionally collect:</p>
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>Medical registration number and council details</li>
            <li>Educational qualifications and work history</li>
            <li>Verification documents</li>
            <li>Bank account details for payment disbursements</li>
          </ul>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="how-we-use" icon={Eye} title="2. How We Use Your Information">
          <p>We use your information to:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Create and manage your account</li>
            <li>Connect patients with doctors and facilitate appointments</li>
            <li>Process payments and send receipts</li>
            <li>Send appointment confirmations and reminders</li>
            <li>Provide customer support</li>
            <li>Improve our platform and develop new features</li>
            <li>Send important service updates and notifications</li>
            <li>Comply with legal obligations</li>
            <li>Detect and prevent fraud or abuse</li>
            <li>Conduct analytics to understand usage patterns</li>
          </ul>
          <p className="mt-3">
            We do <strong>not</strong> sell your personal data to third parties for marketing purposes.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="sharing" icon={Globe} title="3. Sharing of Information">
          <p>We share your information only in these circumstances:</p>

          <p className="font-medium text-slate-700 dark:text-slate-300 mt-3">With Healthcare Providers:</p>
          <p>Your health information is shared with doctors you book appointments with. This is necessary to provide medical services.</p>

          <p className="font-medium text-slate-700 dark:text-slate-300 mt-3">With Service Providers:</p>
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>Payment processors (Stripe, Razorpay) — for payment handling</li>
            <li>Cloud storage (Cloudinary) — for file/image storage</li>
            <li>Email service providers — for sending notifications</li>
            <li>SMS providers (Twilio) — for appointment reminders</li>
            <li>Video call infrastructure — for consultation sessions</li>
          </ul>

          <p className="font-medium text-slate-700 dark:text-slate-300 mt-3">Legal Requirements:</p>
          <p>We may disclose your information if required by law, court order, or government authority.</p>

          <p className="font-medium text-slate-700 dark:text-slate-300 mt-3">Business Transfers:</p>
          <p>In the event of a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction.</p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="health-data" icon={Shield} title="4. Health Data Protection">
          <div className="p-4 bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 rounded-xl">
            <p className="font-semibold text-teal-800 dark:text-teal-300 mb-1">
              Your Health Data is Sensitive — We Treat it That Way
            </p>
            <p className="text-teal-700 dark:text-teal-400">
              Medical information is among the most sensitive personal data. We apply the highest standards of protection to all health-related information.
            </p>
          </div>
          <p className="mt-3">For health data specifically, we:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Encrypt all health records at rest and in transit</li>
            <li>Restrict access to authorized personnel only</li>
            <li>Never use health data for advertising</li>
            <li>Allow you to request deletion of health records</li>
            <li>Follow applicable healthcare data protection regulations</li>
            <li>Conduct regular security audits</li>
          </ul>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="cookies" icon={Server} title="5. Cookies & Tracking">
          <p>We use the following types of cookies and tracking technologies:</p>
          <div className="space-y-3 mt-2">
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <p className="font-medium text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wide mb-1">Essential Cookies</p>
              <p>Required for the platform to function. Cannot be disabled.</p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <p className="font-medium text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wide mb-1">Authentication Tokens</p>
              <p>JWT tokens stored in localStorage to keep you logged in securely.</p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <p className="font-medium text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wide mb-1">Analytics</p>
              <p>Help us understand how the platform is used. Can be disabled in settings.</p>
            </div>
          </div>
          <p className="mt-3">You can control cookies through your browser settings. Disabling essential cookies may affect platform functionality.</p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="data-retention" icon={Database} title="6. Data Retention">
          <p>We retain your data for the following periods:</p>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="text-left py-2 pr-4 font-semibold text-slate-700 dark:text-slate-300">Data Type</th>
                  <th className="text-left py-2 font-semibold text-slate-700 dark:text-slate-300">Retention Period</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {[
                  ['Account information',     'Until account deletion + 30 days'],
                  ['Medical records',         '7 years (legal requirement)'     ],
                  ['Appointment history',     '5 years'                         ],
                  ['Payment records',         '7 years (tax requirement)'       ],
                  ['Chat messages',           '2 years'                         ],
                  ['AI consultation history', '1 year'                          ],
                  ['Log data',                '90 days'                         ],
                ].map(([type, period]) => (
                  <tr key={type}>
                    <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{type}</td>
                    <td className="py-2 text-slate-600 dark:text-slate-400">{period}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="security" icon={Lock} title="7. Data Security">
          <p>We implement industry-standard security measures to protect your data:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>256-bit SSL/TLS encryption for all data in transit</li>
            <li>AES-256 encryption for sensitive data at rest</li>
            <li>Bcrypt password hashing with salt</li>
            <li>JWT-based authentication with short-lived access tokens</li>
            <li>Regular security audits and penetration testing</li>
            <li>Role-based access control (RBAC)</li>
            <li>Two-factor authentication (coming soon)</li>
            <li>Automated threat detection and monitoring</li>
          </ul>
          <p className="mt-3">
            While we take all reasonable measures to protect your data, no method of transmission over the internet is 100% secure. We cannot guarantee absolute security.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="your-rights" icon={Shield} title="8. Your Rights">
          <p>You have the following rights regarding your personal data:</p>
          <div className="space-y-3 mt-3">
            {[
              { right: 'Right to Access',      desc: 'Request a copy of all personal data we hold about you.'                                      },
              { right: 'Right to Correction',  desc: 'Request correction of inaccurate or incomplete data.'                                         },
              { right: 'Right to Deletion',    desc: 'Request deletion of your account and personal data (subject to legal retention requirements).'},
              { right: 'Right to Portability', desc: 'Request your data in a machine-readable format.'                                              },
              { right: 'Right to Object',      desc: 'Object to processing of your data for certain purposes.'                                      },
              { right: 'Right to Withdraw',    desc: 'Withdraw consent for data processing at any time.'                                            },
            ].map(({ right, desc }) => (
              <div key={right} className="flex gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <div className="w-1 bg-teal-500 rounded-full flex-shrink-0" />
                <div>
                  <p className="font-semibold text-slate-700 dark:text-slate-300 text-xs">{right}</p>
                  <p className="text-xs mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3">
            To exercise any of these rights, contact us at{' '}
            <a href="mailto:privacy@mediconnect.health" className="text-teal-600 hover:underline">
              privacy@mediconnect.health
            </a>
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="children" icon={Shield} title="9. Children's Privacy">
          <p>
            MediConnect is not intended for children under 18 years of age. We do not knowingly collect personal information from children under 18.
          </p>
          <p>
            If you are a parent or guardian and believe your child has provided us with personal information, please contact us immediately at{' '}
            <a href="mailto:privacy@mediconnect.health" className="text-teal-600 hover:underline">
              privacy@mediconnect.health
            </a>{' '}
            and we will delete such information promptly.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="international" icon={Globe} title="10. International Data Transfers">
          <p>
            MediConnect operates primarily in India. If you access the Platform from outside India, your data may be transferred to and processed in India or other countries where our service providers operate.
          </p>
          <p>
            We ensure all international transfers comply with applicable data protection laws and that appropriate safeguards are in place.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="changes" icon={Bell} title="11. Changes to This Policy">
          <p>
            We may update this Privacy Policy from time to time. When we make significant changes, we will:
          </p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Update the "Last updated" date at the top of this page</li>
            <li>Send an email notification to all registered users</li>
            <li>Display a prominent notice on the platform</li>
          </ul>
          <p className="mt-3">
            Continued use of MediConnect after changes constitutes acceptance of the updated Privacy Policy.
          </p>
        </Section>

        <div className="border-t border-slate-100 dark:border-slate-800 mb-10" />

        <Section id="contact-privacy" icon={Mail} title="12. Contact Us">
          <p>For privacy-related questions, data requests, or concerns:</p>
          <div className="mt-3 grid sm:grid-cols-2 gap-3">
            {[
              { icon: Mail,  label: 'General Privacy',   value: 'privacy@mediconnect.health',   href: 'mailto:privacy@mediconnect.health'   },
              { icon: Mail,  label: 'Data Requests',     value: 'data@mediconnect.health',       href: 'mailto:data@mediconnect.health'       },
              { icon: Mail,  label: 'Legal',             value: 'legal@mediconnect.health',      href: 'mailto:legal@mediconnect.health'      },
              { icon: Shield,label: 'Security Reports',  value: 'security@mediconnect.health',   href: 'mailto:security@mediconnect.health'   },
            ].map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center flex-shrink-0">
                  <Icon size={14} className="text-teal-600" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-medium uppercase">{label}</p>
                  <a href={href} className="text-xs text-teal-600 hover:underline">{value}</a>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Footer */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-8 mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400">© 2025 MediConnect. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/terms"    className="text-xs text-teal-600 hover:underline">Terms of Service</Link>
            <Link to="/register" className="text-xs text-teal-600 hover:underline">Sign Up</Link>
            <Link to="/login"    className="text-xs text-teal-600 hover:underline">Login</Link>
          </div>
        </div>

      </div>
    </div>
  )
}