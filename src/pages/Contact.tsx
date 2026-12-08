import { CheckCircle2, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import React, { useState } from 'react';
import { SITE_CONFIG } from '../data/siteConfig';

interface ContactForm {
  name: string;
  email: string;
  mobile: string;
  message: string;
}

export function Contact() {
  const [form, setForm] = useState<ContactForm>({
    name: '',
    email: '',
    mobile: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactForm, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next: Partial<Record<keyof ContactForm, string>> = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      next.mobile = 'Please enter a valid 10-digit mobile number.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please enter a message (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#0B1312] pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="border-b border-white/10 pb-10">
          <span className="text-xs uppercase tracking-[0.24em] text-[#D9B26F]">
            Store Support
          </span>
          <h1 className="mt-2 font-editorial text-4xl text-[#F5EFE4] sm:text-5xl">
            Contact Us
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#A6B5B0]">
            Visit our Mancherial showroom or reach out for Men&apos;s, Women&apos;s &amp; Kids&apos; dress availability, sizing, or enquiries.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Store Details */}
          <div className="space-y-6 lg:col-span-5">
            <div className="border border-white/10 bg-[#111D1B] p-6 sm:p-8">
              <h2 className="font-editorial text-2xl text-[#F5EFE4]">
                Showroom Details
              </h2>
              <p className="mt-2 text-xs text-[#A6B5B0]">
                {SITE_CONFIG.businessHoursPlaceholder}
              </p>

              <div className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B26F]" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#A6B5B0]">
                      Address
                    </p>
                    <p className="mt-1 text-[#F5EFE4]">{SITE_CONFIG.addressPlaceholder}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B26F]" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#A6B5B0]">
                      Store Phone
                    </p>
                    <p className="mt-1 text-[#F5EFE4]">{SITE_CONFIG.phonePlaceholder}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B26F]" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-[#A6B5B0]">
                      Email
                    </p>
                    <p className="mt-1 text-[#F5EFE4]">{SITE_CONFIG.emailPlaceholder}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 border-t border-white/10 pt-5">
                  <a
                    href={`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(SITE_CONFIG.whatsappDefaultMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-[#D9B26F] bg-[#D9B26F] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1312] transition-colors hover:bg-[#E8CB92]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>WhatsApp Shop</span>
                  </a>
                  <a
                    href={SITE_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-[#D9B26F]/50 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#D9B26F] transition-colors hover:bg-[#D9B26F] hover:text-[#0B1312]"
                  >
                    <Instagram className="h-4 w-4" />
                    <span>{SITE_CONFIG.instagramHandle}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="border border-white/10 bg-[#111D1B] p-6 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#D9B26F]" />
                  <h2 className="mt-4 font-editorial text-3xl text-[#F5EFE4]">
                    Demo Enquiry Recorded
                  </h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#A6B5B0]">
                    Thank you, {form.name}. Your message has been validated and captured in this prototype preview. Connect an email API or CRM webhook before launch to deliver live notifications.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({ name: '', email: '', mobile: '', message: '' });
                    }}
                    className="mt-6 border border-[#D9B26F] px-6 py-2.5 text-xs uppercase tracking-[0.16em] text-[#D9B26F] hover:bg-[#D9B26F] hover:text-[#0B1312]"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <h2 className="font-editorial text-2xl text-[#F5EFE4]">
                    Send an Enquiry
                  </h2>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="ct-name"
                        className="block text-[11px] uppercase tracking-[0.16em] text-[#A6B5B0]"
                      >
                        Full Name *
                      </label>
                      <input
                        id="ct-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Your name"
                        className="mt-2 w-full border border-white/15 bg-[#0B1312] px-4 py-3 text-sm text-[#F5EFE4] placeholder:text-[#A6B5B0]/40 focus:border-[#D9B26F] focus:outline-none"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="ct-mobile"
                        className="block text-[11px] uppercase tracking-[0.16em] text-[#A6B5B0]"
                      >
                        Mobile Number *
                      </label>
                      <input
                        id="ct-mobile"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={form.mobile}
                        onChange={(e) =>
                          setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })
                        }
                        placeholder="10-digit mobile number"
                        className="mt-2 w-full border border-white/15 bg-[#0B1312] px-4 py-3 text-sm text-[#F5EFE4] placeholder:text-[#A6B5B0]/40 focus:border-[#D9B26F] focus:outline-none"
                      />
                      {errors.mobile && (
                        <p className="mt-1.5 text-xs text-red-400">{errors.mobile}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="ct-email"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#A6B5B0]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="ct-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@example.com"
                      className="mt-2 w-full border border-white/15 bg-[#0B1312] px-4 py-3 text-sm text-[#F5EFE4] placeholder:text-[#A6B5B0]/40 focus:border-[#D9B26F] focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="ct-message"
                      className="block text-[11px] uppercase tracking-[0.16em] text-[#A6B5B0]"
                    >
                      Message *
                    </label>
                    <textarea
                      id="ct-message"
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us which garment, size, or occasion you are enquiring about..."
                      className="mt-2 w-full border border-white/15 bg-[#0B1312] px-4 py-3 text-sm text-[#F5EFE4] placeholder:text-[#A6B5B0]/40 focus:border-[#D9B26F] focus:outline-none"
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="min-h-[48px] border border-[#D9B26F] bg-[#D9B26F] px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B1312] transition-colors hover:bg-[#E8CB92]"
                  >
                    Submit Demo Enquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
