'use client'

import { useEffect, useState, useCallback } from 'react'
import { useBusinessStore } from '@/store/business'
import { messagesApi } from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { MessageSquare, Search, Building2, Bot, User, Clock } from 'lucide-react'
import Link from 'next/link'
import { formatDateTime } from '@/lib/utils'

export default function MessagesPage() {
  const { toast } = useToast()
  const selectedBusiness = useBusinessStore((state) => state.selectedBusiness)
  const [conversations, setConversations] = useState<any[]>([])
  const [selectedConversation, setSelectedConversation] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const loadConversations = useCallback(async () => {
    if (!selectedBusiness) return
    setLoading(true)
    try {
      const response = await messagesApi.getAll(selectedBusiness.id)
      const groupedMessages = groupMessagesByPhone(response.data || [])
      setConversations(groupedMessages)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'No se pudieron cargar las conversaciones',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [selectedBusiness, toast])

  useEffect(() => {
    if (selectedBusiness) {
      loadConversations()
    }
  }, [selectedBusiness, loadConversations])

  const groupMessagesByPhone = (messages: any[]) => {
    const grouped = messages.reduce((acc: any, msg: any) => {
      const phone = msg.fromNumber
      if (!acc[phone]) {
        acc[phone] = {
          phone,
          lastMessage: msg.body,
          lastMessageAt: msg.createdAt,
          unreadCount: 0,
          messages: [],
        }
      }
      acc[phone].messages.push(msg)
      if (new Date(msg.createdAt) > new Date(acc[phone].lastMessageAt)) {
        acc[phone].lastMessage = msg.body
        acc[phone].lastMessageAt = msg.createdAt
      }
      return acc
    }, {})
    return Object.values(grouped).sort((a: any, b: any) => 
      new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
    )
  }

  const loadConversation = async (phone: string) => {
    if (!selectedBusiness) return
    try {
      const response = await messagesApi.getConversation(selectedBusiness.id, phone)
      const data = Array.isArray(response.data) ? response.data : []
      setMessages(data)
      setSelectedConversation(conversations.find((c: any) => c.phone === phone))
    } catch (error) {
      toast({
        title: 'Error',
        description: 'No se pudo cargar la conversación',
        variant: 'destructive',
      })
    }
  }

  const filteredConversations = conversations.filter((conv: any) => {
    const phone = conv.phone || ''
    const lastMessage = (conv.lastMessage || '').toLowerCase()
    const query = searchQuery.toLowerCase()
    return phone.includes(searchQuery) || lastMessage.includes(query)
  })

  const safeMessages = Array.isArray(messages) ? messages : []

  if (!selectedBusiness) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <Building2 className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No hay negocio seleccionado</h2>
        <p className="text-gray-600 mb-6">Selecciona un negocio para ver mensajes</p>
        <Link href="/businesses">
          <Button>Ir a Negocios</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Mensajes</h1>
        <p className="text-gray-600 mt-1">Conversaciones de WhatsApp con clientes</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
        {/* Lista de conversaciones */}
        <Card className="lg:col-span-1 overflow-hidden flex flex-col">
          <div className="p-4 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar conversaciones..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <CardContent className="p-0 overflow-y-auto flex-1">
            {loading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Cargando...</p>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="text-center py-12 px-4">
                <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 text-sm">No hay conversaciones</p>
              </div>
            ) : (
              <div className="divide-y">
                {filteredConversations.map((conv: any, index: number) => (
                  <button
                    key={conv.phone || `conversation-${index}`}
                    onClick={() => loadConversation(conv.phone)}
                    className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                      selectedConversation?.phone === conv.phone ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-gray-900 truncate">{conv.phone}</p>
                          <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                            {new Date(conv.lastMessageAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 truncate">{conv.lastMessage}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Área de mensajes */}
        <Card className="lg:col-span-2 overflow-hidden flex flex-col">
          {selectedConversation ? (
            <>
              <div className="p-4 border-b bg-gray-50">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{selectedConversation.phone}</p>
                    <p className="text-sm text-gray-500">WhatsApp</p>
                  </div>
                </div>
              </div>
              <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {safeMessages.map((msg: any) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.direction === 'OUTBOUND' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-lg p-3 ${
                        msg.direction === 'OUTBOUND'
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <div className="flex items-center space-x-2 mb-1">
                        {msg.handledByAI && (
                          <Bot className="w-4 h-4" />
                        )}
                        <span className="text-xs opacity-75">
                          {formatDateTime(msg.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm whitespace-pre-wrap">{msg.body}</p>
                      {msg.handledByAI && (
                        <p className="text-xs opacity-75 mt-1">
                          Respondido por IA (confianza: {Math.round(msg.aiConfidence * 100)}%)
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </>
          ) : (
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Selecciona una conversación
                </h3>
                <p className="text-gray-600">
                  Elige una conversación de la lista para ver los mensajes
                </p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )
}
