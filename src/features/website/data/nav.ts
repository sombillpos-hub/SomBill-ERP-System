/* Site map shared by the navbar, mobile menu, command palette and footer. */
import type { LucideIcon } from 'lucide-react'
import {
  BookOpen, Building2, Calculator, CalendarClock, Handshake, History, Info, LifeBuoy, Mail, PlugZap, Rocket,
  ShieldCheck, Activity, Sparkles, Star, Tag, Briefcase, FileText, Store, Home, LayoutGrid,
} from 'lucide-react'
import { bi, type Bi } from './site'

export type NavLinkItem = { to: string; icon: LucideIcon; title: Bi; desc: Bi }

export const RESOURCES: { group: Bi; items: NavLinkItem[] }[] = [
  { group: bi('Baro', 'Learn'), items: [
    { to: '/help', icon: LifeBuoy, title: bi('Xarunta Caawinta', 'Help Center'), desc: bi('Hagayaal tallaabo-tallaabo ah', 'Step-by-step guides') },
    { to: '/changelog', icon: History, title: bi('Waxa Cusub', 'What\'s New'), desc: bi('Cusbooneysiinta alaabta', 'Product updates') },
    { to: '/roi', icon: Calculator, title: bi('Xisaabiyaha Faa\'iidada', 'ROI Calculator'), desc: bi('Inta aad badbaadin doonto', 'See what you\'ll save') },
  ] },
  { group: bi('Shirkadda', 'Company'), items: [
    { to: '/about', icon: Info, title: bi('Nagu saabsan', 'About us'), desc: bi('Sheekadeena & hadafka', 'Our story & mission') },
    { to: '/customers', icon: Star, title: bi('Macaamiisha', 'Customers'), desc: bi('Sheekooyin guul', 'Success stories') },
    { to: '/careers', icon: Briefcase, title: bi('Shaqooyin', 'Careers'), desc: bi('Nagu soo biir', 'Join the team') },
    { to: '/partners', icon: Handshake, title: bi('La-hawlgalayaal', 'Partners'), desc: bi('Iibiye & reseller', 'Resellers & agents') },
  ] },
  { group: bi('Kalsooni', 'Trust'), items: [
    { to: '/security', icon: ShieldCheck, title: bi('Amniga', 'Security'), desc: bi('Sida xogtaada loo ilaaliyo', 'How your data is protected') },
    { to: '/integrations', icon: PlugZap, title: bi('Isku-xidhka', 'Integrations'), desc: bi('EVC, Zaad, WhatsApp & kuwo kale', 'EVC, Zaad, WhatsApp & more') },
    { to: '/status', icon: Activity, title: bi('Xaaladda Nidaamka', 'System Status'), desc: bi('Uptime live ah', 'Live uptime') },
  ] },
]

/** Every public page, for search + footer. */
export const PAGES: { to: string; icon: LucideIcon; title: Bi; keywords?: string }[] = [
  { to: '/', icon: Home, title: bi('Hoyga', 'Home') },
  { to: '/features', icon: LayoutGrid, title: bi('Astaamaha', 'Features'), keywords: 'modules pos stock accounting' },
  { to: '/solutions', icon: Store, title: bi('Xalal Warshadeed', 'Solutions by industry'), keywords: 'industries retail pharmacy' },
  { to: '/pricing', icon: Tag, title: bi('Qiimaha', 'Pricing'), keywords: 'plans price cost' },
  { to: '/roi', icon: Calculator, title: bi('Xisaabiyaha Faa\'iidada', 'ROI Calculator'), keywords: 'savings roi' },
  { to: '/customers', icon: Star, title: bi('Macaamiisha', 'Customers'), keywords: 'case studies stories' },
  { to: '/integrations', icon: PlugZap, title: bi('Isku-xidhka', 'Integrations'), keywords: 'evc zaad sahal edahab whatsapp printer' },
  { to: '/security', icon: ShieldCheck, title: bi('Amniga', 'Security'), keywords: 'otp backup encryption' },
  { to: '/help', icon: LifeBuoy, title: bi('Xarunta Caawinta', 'Help Center'), keywords: 'faq support guide' },
  { to: '/changelog', icon: History, title: bi('Waxa Cusub', 'Changelog'), keywords: 'updates release' },
  { to: '/demo', icon: CalendarClock, title: bi('Qabso Demo', 'Book a Demo'), keywords: 'demo meeting' },
  { to: '/about', icon: Info, title: bi('Nagu saabsan', 'About') },
  { to: '/careers', icon: Briefcase, title: bi('Shaqooyin', 'Careers'), keywords: 'jobs' },
  { to: '/partners', icon: Handshake, title: bi('La-hawlgalayaal', 'Partners'), keywords: 'reseller agent' },
  { to: '/status', icon: Activity, title: bi('Xaaladda Nidaamka', 'System Status'), keywords: 'uptime' },
  { to: '/contact', icon: Mail, title: bi('Xidhiidh', 'Contact') },
  { to: '/collection', icon: Sparkles, title: bi('Bakhaarka Online (demo)', 'Online Storefront (demo)') },
  { to: '/register', icon: Rocket, title: bi('Diiwaangeli Ganacsigaaga', 'Register your business'), keywords: 'signup trial' },
  { to: '/login', icon: Building2, title: bi('Gal', 'Login'), keywords: 'signin' },
  { to: '/privacy', icon: FileText, title: bi('Qaanuunka Asturnaanta', 'Privacy Policy') },
  { to: '/terms', icon: BookOpen, title: bi('Shuruudaha', 'Terms of Service') },
]
