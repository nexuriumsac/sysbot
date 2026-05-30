'use client'

import { useEffect, useState, useCallback } from 'react'
import { useBusinessStore } from '@/store/business'
import { leadsApi } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { Users, TrendingUp, UserCheck, Building2, User, Phone, Mail } from 'lucide-react'
import Link from 'next/link'
import { formatDateTime } from '@/lib/utils'

const statusColors = {
  NEW: 'bg-blue-100 text-blue-800',
  CONTACTED: 'bg-yellow-100 text-yellow-800',
  QUALIFIED: 'bg-purple-100 text-purple-800',
  CONVERTED: 'bg-green-100 text-green-800',
  LOST: 'bg-red-100 text-red-800',
}

const statusLabels = {
  NEW: 'Nuevo',
  CONTACTED: 'Contactado',
  QUALIFIED: 'Calificado',
  CONVERTED: 'Convertido',
  LOST: 'Perdido',
}

export default function LeadsPage() {
  const { toast } = useToast()
  const selectedBusiness = useBusinessStore((state) => state.selectedBusiness)
  const [leads, setLeads] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState<string>('all')

  const loadLeads = useCallback(async () => {
    if (!selectedBusiness) return
    setLoading(true)
    try {
      const response = await leadsApi.getAll(selectedBusiness.id)
      setLeads(response.data)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'No se pudieron cargar los leads',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [selectedBusiness, toast])

  useEffect(() => {
    if (selectedBusiness) {
      loadLeads()
    }
  }, [selectedBusiness, loadLeads])

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await leadsApi.update(id, { status })
      toast({
        title: 'Lead actualizado',
        description: 'El estado del lead se actualizó correctamente',
      })
      loadLeads()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'No se pudo actualizar el lead',
        variant: 'destructive',
      })
    }
  }

  const filteredLeads = leads.filter((lead) => {
    if (filter === 'all') return true
    return lead.status === filter
  })

  const newLeads = leads.filter((l) => l.status === 'NEW').length
  const convertedLeads = leads.filter((l) => l.status === 'CONVERTED').length
  const conversionRate = leads.length > 0 ? ((convertedLeads / leads.length) * 100).toFixed(1) : 0

  if (!selectedBusiness) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Building2 className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No hay negocio seleccionado</h2>
        <p className="text-gray-600 mb-6">Selecciona un negocio para ver leads</p>
        <Link href="/businesses">
          <Button>Ir a Negocios</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Leads</h1>
        <p className="text-gray-600 mt-1">Gestiona tus prospectos y oportunidades</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Leads</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{leads.length}</p>
              </div>
              <Users className="w-10 h-10 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Nuevos</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{newLeads}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tasa de Conversión</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{conversionRate}%</p>
              </div>
              <UserCheck className="w-10 h-10 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Todos los Leads</CardTitle>
            <div className="flex space-x-2">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
              >
                Todos
              </Button>
              <Button
                variant={filter === 'NEW' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('NEW')}
              >
                Nuevos
              </Button>
              <Button
                variant={filter === 'QUALIFIED' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('QUALIFIED')}
              >
                Calificados
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Cargando leads...</p>
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No hay leads</h3>
              <p className="text-gray-600">Los leads aparecerán aquí cuando se generen</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded ${
                            statusColors[lead.status as keyof typeof statusColors]
                          }`}
                        >
                          {statusLabels[lead.status as keyof typeof statusLabels]}
                        </span>
                        <span className="text-sm text-gray-600">
                          {formatDateTime(lead.createdAt)}
                        </span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2 text-sm">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">{lead.name}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span>{lead.phone}</span>
                        </div>
                        {lead.email && (
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <Mail className="w-4 h-4 text-gray-400" />
                            <span>{lead.email}</span>
                          </div>
                        )}
                        {lead.source && (
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">Fuente:</span> {lead.source}
                          </p>
                        )}
                        {lead.notes && (
                          <p className="text-sm text-gray-600 mt-2 p-2 bg-gray-50 rounded">
                            {lead.notes}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="ml-4 flex flex-col space-y-2">
                      {lead.status === 'NEW' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleStatusChange(lead.id, 'CONTACTED')}
                          >
                            Contactar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusChange(lead.id, 'LOST')}
                          >
                            Descartar
                          </Button>
                        </>
                      )}
                      {lead.status === 'CONTACTED' && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusChange(lead.id, 'QUALIFIED')}
                        >
                          Calificar
                        </Button>
                      )}
                      {lead.status === 'QUALIFIED' && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusChange(lead.id, 'CONVERTED')}
                        >
                          Convertir
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
