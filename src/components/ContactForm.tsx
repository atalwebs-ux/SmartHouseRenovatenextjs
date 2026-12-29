'use client'

import { useState, type FormEvent } from 'react'
import { Icon } from '@/components/SiteShell'
import { solid } from '@/components/styles'

export default function ContactForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) return
    setSent(true)
    setName('')
    setEmail('')
    setSubject('')
    setMessage('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border border-rule bg-white p-6 sm:p-8">
      <div>
        <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-forest">Your Name</label>
        <input id="contact-name" type="text" required value={name} onChange={(e) => { setName(e.target.value); setSent(false) }} placeholder="Alex Morgan" className="min-h-12 w-full border border-rule bg-ivory px-4 text-sm text-charcoal" />
      </div>
      <div>
        <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-forest">Email Address</label>
        <input id="contact-email" type="email" required value={email} onChange={(e) => { setEmail(e.target.value); setSent(false) }} placeholder="Enter your email address" className="min-h-12 w-full border border-rule bg-ivory px-4 text-sm text-charcoal" />
      </div>
      <div>
        <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-semibold text-forest">Topic</label>
        <input id="contact-subject" type="text" value={subject} onChange={(e) => { setSubject(e.target.value); setSent(false) }} placeholder="Article suggestion or question" className="min-h-12 w-full border border-rule bg-ivory px-4 text-sm text-charcoal" />
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-forest">Message</label>
        <textarea id="contact-message" rows={5} required value={message} onChange={(e) => { setMessage(e.target.value); setSent(false) }} placeholder="How can we help?" className="w-full border border-rule bg-ivory p-4 text-sm text-charcoal" />
      </div>
      <button type="submit" className={solid}>Send Message <Icon name="arrow" size={18} /></button>
      {sent && <p role="status" className="border border-rule bg-[#eeeae0] p-3 text-sm font-medium text-forest">Thank you for your note! Your message preview was recorded for this session.</p>}
    </form>
  )
}
