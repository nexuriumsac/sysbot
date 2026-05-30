'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  LayoutDashboard,
  Building2,
  FileText,
  MessageSquare,
  Settings,
  CalendarCheck,
  ShoppingBag,
  Utensils,
  Stethoscope,
  GraduationCap,
  HomeIcon,
  Users,
  Wrench,
  Activity,
  Sparkles,
  Send,
  Radio,
  Database,
  ChevronDown,
  ChevronRight,
  CreditCard,
  UserCheck,
  TrendingUp,
  BarChart3,
  PieChart,
  DollarSign
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useBusinessStore } from '@/store/business'

type NavItem = {
  title: string
  href?: string
  icon: any
  children?: NavItem[]
  isSubmenu?: boolean
}

const baseNav: NavItem[] = [
  { title: 'Resumen', href: '/dashboard', icon: LayoutDashboard },
  { title: 'Mensajes', href: '/messages', icon: MessageSquare },
  { title: 'Bot Builder', href: '/bot-builder', icon: Sparkles },
  { title: 'Canales', href: '/channels', icon: Radio },
  { title: 'Conocimiento', href: '/files', icon: FileText },
  { title: 'CRM', href: '/contacts', icon: Users },
  { title: 'Configuración', href: '/settings', icon: Settings },
  { title: 'Suscripción', href: '/dashboard/subscription', icon: CreditCard },
]

const industryNav: Record<string, NavItem[]> = {
  RESTAURANT: [
    { title: 'Pedidos', href: '/orders', icon: Utensils },
    { title: 'Leads', href: '/leads', icon: Users },
    { title: 'Recomendaciones', href: '/recommendations', icon: Sparkles },
  ],
  RETAIL: [
    { title: 'Pedidos', href: '/orders', icon: ShoppingBag },
    { title: 'Leads', href: '/leads', icon: Users },
    { title: 'Recomendaciones', href: '/recommendations', icon: Sparkles },
  ],
  SERVICES: [
    { title: 'Citas', href: '/appointments', icon: CalendarCheck },
    { title: 'Leads', href: '/leads', icon: Users },
    { title: 'Recomendaciones', href: '/recommendations', icon: Sparkles },
  ],
  CLINIC: [
    { title: 'Citas', href: '/appointments', icon: Stethoscope },
    { title: 'Notificaciones', href: '/notifications', icon: Activity },
    { title: 'Recomendaciones', href: '/recommendations', icon: Send },
  ],
  ACADEMY: [
    { title: 'Citas', href: '/appointments', icon: GraduationCap },
    { title: 'Leads', href: '/leads', icon: Users },
    { title: 'Recomendaciones', href: '/recommendations', icon: Sparkles },
  ],
  REAL_ESTATE: [
    { title: 'Leads', href: '/leads', icon: HomeIcon },
    { title: 'Mensajes', href: '/messages', icon: MessageSquare },
    { title: 'Recomendaciones', href: '/recommendations', icon: Sparkles },
  ],
  AUTOMOTIVE: [
    { title: 'Pedidos', href: '/orders', icon: ShoppingBag },
    { title: 'Citas', href: '/appointments', icon: CalendarCheck },
    { title: 'Recomendaciones', href: '/recommendations', icon: Sparkles },
  ],
  TECHNOLOGY: [
    { title: 'Pedidos', href: '/orders', icon: Wrench },
    { title: 'Leads', href: '/leads', icon: Users },
    { title: 'Recomendaciones', href: '/recommendations', icon: Sparkles },
  ],
  OTHER: [
    { title: 'Citas', href: '/appointments', icon: CalendarCheck },
    { title: 'Leads', href: '/leads', icon: Users },
    { title: 'Recomendaciones', href: '/recommendations', icon: Sparkles },
  ],
}

function mergeNav(base: NavItem[], extra: NavItem[]) {
  const map = new Map<string, NavItem>()
  base.forEach((item) => {
    if (item.href) map.set(item.href, item)
  })
  extra.forEach((item) => {
    if (!map.has(item.href || '')) {
      map.set(item.href || '', item)
    }
  })
  return Array.from(map.values())
}

function SimpleNavItem({ item, pathname }: { item: NavItem; pathname: string }) {
  const Icon = item.icon
  const active = pathname === item.href

  return (
    <li>
      <Link
        href={item.href || ''}
        className={cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          active ? 'bg-primary text-white shadow-lg' : 'text-gray-600 hover:bg-gray-100'
        )}
      >
        <Icon className={cn('h-4 w-4', active ? 'text-white' : 'text-gray-400')} />
        {item.title}
      </Link>
    </li>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const selectedBusiness = useBusinessStore((state) => state.selectedBusiness)

  const navItems = mergeNav(baseNav, selectedBusiness ? industryNav[selectedBusiness.industryType] ?? [] : [])

  return (
    <aside className="hidden md:flex md:w-64 lg:w-72 xl:w-80 h-screen sticky top-0 flex-col border-r bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="px-6 pt-8 pb-6 border-b">
        <div className="text-xs uppercase tracking-wide text-gray-500 mb-2">Sistema Inteligente</div>
        <h1 className="text-2xl font-bold text-gray-900">SYST</h1>
        <p className="text-sm text-gray-500 mt-1">Panel por rubro</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-6">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <SimpleNavItem key={item.href || item.title || 'nav-item'} item={item} pathname={pathname || ''} />
          ))}
        </ul>
      </nav>

      <div className="px-4 py-6 border-t bg-gradient-to-br from-slate-50 to-white">
        {selectedBusiness ? (
          <div className="rounded-lg border border-dashed p-4">
            <p className="text-xs uppercase text-gray-500 mb-1">Negocio activo</p>
            <p className="text-base font-semibold text-gray-900">{selectedBusiness.name}</p>
            <p className="text-xs font-medium text-primary mt-1">
              {selectedBusiness.industryType.replace('_', ' ')}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {selectedBusiness.categories.slice(0, 4).map((category) => (
                <span
                  key={category}
                  className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary uppercase tracking-wide"
                >
                  {category}
                </span>
              ))}
              {selectedBusiness.categories.length > 4 && (
                <span className="text-xs text-gray-500">+{selectedBusiness.categories.length - 4}</span>
              )}
            </div>
            <Link
              href="/businesses"
              className="mt-4 inline-flex items-center text-xs font-medium text-primary hover:underline"
            >
              Cambiar o configurar &rarr;
            </Link>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed p-4 text-sm text-gray-600">
            No has configurado ningún negocio.{' '}
            <Link href="/businesses" className="text-primary font-semibold">
              Configura el primero
            </Link>
            .
          </div>
        )}
      </div>
    </aside>
  )
}
