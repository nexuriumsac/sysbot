'use client'

import { useEffect, useState, useCallback } from 'react'
import { useBusinessStore } from '@/store/business'
import { businessApi } from '@/lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  MessageSquare,
  Bot,
  Clock,
  TrendingUp,
  Calendar,
  ShoppingCart,
  Users,
  Building2,
} from 'lucide-react'
import Link from 'next/link'
import { useToast } from '@/hooks/use-toast'

export default function DashboardPage() {
  const { toast } = useToast()
  const { selectedBusiness, loadBusinesses } = useBusinessStore()
  const [metrics, setMetrics] = useState<any>(null)
  const [activity, setActivity] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Cargar negocios al montar el componente
  useEffect(() => {
    loadBusinesses()
  }, [loadBusinesses])

  const loadMetrics = useCallback(async () => {
    if (!selectedBusiness) return

    try {
      const response = await businessApi.getMetrics(selectedBusiness.id)
      setMetrics(response.data)
    } catch (error) {
      toast({
        title: 'Error al cargar métricas',
        description: 'No se pudieron cargar las métricas del negocio',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [selectedBusiness, toast])

  const loadActivity = useCallback(async () => {
    if (!selectedBusiness) return

    try {
      const response = await businessApi.getRecentActivity(selectedBusiness.id)
      setActivity(response.data)
    } catch (error) {
      console.error('Error al cargar actividad:', error)
    }
  }, [selectedBusiness])

  useEffect(() => {
    if (selectedBusiness) {
      loadMetrics()
      loadActivity()
    } else {
      setLoading(false)
    }
  }, [selectedBusiness, loadMetrics, loadActivity])

  if (!selectedBusiness) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Building2 className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No hay negocio seleccionado</h2>
        <p className="text-gray-600 mb-6">Selecciona o crea un negocio para comenzar</p>
        <Link href="/businesses">
          <Button>Ir a Negocios</Button>
        </Link>
      </div>
    )
  }

  const stats = [
    {
      name: 'Mensajes Totales',
      value: metrics?.totalMessages || 0,
      icon: MessageSquare,
      color: 'bg-blue-500',
    },
    {
      name: 'Respuestas IA',
      value: metrics?.messagesHandledByAI || 0,
      icon: Bot,
      color: 'bg-purple-500',
    },
    {
      name: 'Tiempo Promedio',
      value: `${metrics?.averageResponseTime || 0}s`,
      icon: Clock,
      color: 'bg-green-500',
    },
    {
      name: 'Conversaciones Activas',
      value: metrics?.activeConversations || 0,
      icon: TrendingUp,
      color: 'bg-orange-500',
    },
  ]

  const quickStats = [
    {
      name: 'Citas Hoy',
      value: metrics?.appointmentsToday || 0,
      icon: Calendar,
      href: '/appointments',
    },
    {
      name: 'Pedidos Hoy',
      value: metrics?.ordersToday || 0,
      icon: ShoppingCart,
      href: '/orders',
    },
    {
      name: 'Leads Generados',
      value: metrics?.leadsGenerated || 0,
      icon: Users,
      href: '/leads',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Bienvenido al panel de {selectedBusiness.name}
        </p>
      </div>

      {/* Main stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name} className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {quickStats.map((stat) => (
          <Link key={stat.name} href={stat.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  </div>
                  <stat.icon className="w-8 h-8 text-gray-400" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Actividad Reciente</CardTitle>
            <CardDescription>Últimas interacciones con clientes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loading ? (
                <p className="text-sm text-gray-500 text-center py-8">Cargando...</p>
              ) : activity.length > 0 ? (
                <div className="space-y-4">
                  {activity.map((item) => (
                    <div key={item.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className={`mt-1 p-2 rounded-full ${item.direction === 'INBOUND' ? 'bg-blue-100' : 'bg-green-100'}`}>
                        <MessageSquare className={`w-4 h-4 ${item.direction === 'INBOUND' ? 'text-blue-600' : 'text-green-600'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {item.direction === 'INBOUND' ? item.from : 'Bot Response'}
                          </p>
                          <span className="text-[10px] text-gray-400">
                            {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 truncate">{item.content || 'Mensaje de medios'}</p>
                        {item.aiResponse && (
                          <div className="flex items-center gap-1 mt-1">
                            <Bot className="w-3 h-3 text-purple-500" />
                            <span className="text-[10px] text-purple-600 font-medium">Respondido por IA</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 text-center py-8">
                  No hay actividad reciente
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
