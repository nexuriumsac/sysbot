# 🏢 RUBRO: OTROS / GENÉRICO - DOCUMENTACIÓN DETALLADA

## 📋 **Descripción General**

El rubro **OTROS** está diseñado para cualquier tipo de negocio que no encaje específicamente en las categorías anteriores (RESTAURANT, CLINIC, REAL_ESTATE, ACADEMY, RETAIL, SERVICES). Este rubro es completamente **configurable** y adaptable a las necesidades específicas del negocio.

---

## 🎯 **Características del Rubro Genérico**

### **✅ Ventajas del Rubro OTROS:**
- 🔧 **Totalmente personalizable** - Define tus propios flujos
- 🎨 **Plantillas base** - Puedes adaptar cualquier funcionalidad
- ⚙️ **Configuración flexible** - Eliges qué módulos activar
- 📦 **Escalable** - Crece según tus necesidades
- 🔄 **Integrable** - Conecta con cualquier servicio externo

---

## 🎯 **Plan de Respuestas Base (Customizable)**

### **1. Mensaje de Bienvenida (Template Base)**

```
🏢 ¡Bienvenido a [Nombre del Negocio]!

Gracias por contactarnos 💼

*[Personaliza este mensaje según tu negocio]*

OPCIONES BASE:
1️⃣ 📋 Información sobre nuestros servicios
2️⃣ 📅 Agendar cita/reunión/consulta
3️⃣ 💬 Hacer una consulta/pregunta
4️⃣ 🛒 Ver productos/servicios
5️⃣ 📍 Ubicación y horarios
6️⃣ 💬 Hablar con un representante

Responde con el número de la opción que deseas.
```

---

## 🔧 **CONFIGURACIÓN POR TIPO DE NEGOCIO**

### **Ejemplo 1: Taller Mecánico**

```
🔧 *TALLER MECÁNICO [Nombre]*

1️⃣ 🔧 Solicitar cotización de reparación
2️⃣ 📅 Agendar cita para revisión
3️⃣ 🚗 Estado de mi vehículo (taller)
4️⃣ 🛒 Ver repuestos disponibles
5️⃣ ⏰ Promociones en mantenimiento
6️⃣ 🆘 Emergencia vehicular
7️⃣ 💬 Hablar con mecánico

*FLUJOS ESPECÍFICOS:*
- Revisión vehicular con fotos
- Cotización de repuestos
- Historial de mantenimiento
- Recordatorios de service
```

### **Ejemplo 2: Agencia de Viajes**

```
✈️ *AGENCIA DE VIAJES [Nombre]*

1️⃣ ✈️ Buscar vuelos
2️⃣ 🏨 Buscar hoteles
3️⃣ 🎫 Paquetes turísticos
4️⃣ 🚗 Alquiler de autos
5️⃣ 📅 Reservar viaje
6️⃣ 📝 Estado de mi reserva
7️⃣ 🆘 Emergencia de viaje
8️⃣ 💬 Hablar con agente

*FLUJOS ESPECÍFICOS:*
- Búsqueda de vuelos por destino/fecha
- Comparación de precios
- Itinerario de viaje
- Check-in online
- Recordatorios de vuelo
```

### **Ejemplo 3: Salón de Belleza/Spa**

```
💅 *SALÓN DE BELLEZA [Nombre]*

1️⃣ 💇 Ver servicios disponibles
2️⃣ 📅 Agendar cita
3️⃣ 💰 Ver precios y promociones
4️⃣ 👩‍🎨 Ver profesionales/estilistas
5️⃣ 🎁 Paquetes y membresías
6️⃣ ⏰ Recordatorio de próxima cita
7️⃣ 💬 Hablar con estilista

*FLUJOS ESPECÍFICOS:*
- Galería de estilos/peinados
- Agendamiento por servicio/estilista
- Promociones día de la semana
- Recordatorios de mantenimiento
```

### **Ejemplo 4: Gimnasio/Fitness**

```
🏋️ *GIMNASIO [Nombre]*

1️⃣ 💪 Ver planes de membresía
2️⃣ 📅 Reservar clase/grupo
3️⃣ 👨‍🏫 Ver entrenadores personales
4️⃣ 📊 Mi progreso/rutina
5️⃣ 🥗 Plan nutricional
6️⃣ 📋 Reservar locker/duchas
7️⃣ 🎁 Promociones y descuentos
8️⃣ 💬 Hablar con entrenador

*FLUJOS ESPECÍFICOS:*
- Rutinas de ejercicio personalizadas
- Reserva de clases (spinning, yoga, etc.)
- Seguimiento de peso/medidas
- Recordatorios de entrenamiento
```

### **Ejemplo 5: Veterinaria/Pet Shop**

```
🐕 *VETERINARIA / PET SHOP [Nombre]*

1️⃣ 🏥 Agendar consulta veterinaria
2️⃣ 💉 Vacunación y desparasitación
3️⃣ ✂️ Grooming/peluquería canina
4️⃣ 🛒 Comprar alimentos/productos
5️⃣ 🏨 Hotel para mascotas
6️⃣ 🆘 Emergencia veterinaria
7️⃣ 📋 Historial médico de mi mascota
8️⃣ 💬 Hablar con veterinario

*FLUJOS ESPECÍFICOS:*
- Ficha médica por mascota
- Recordatorios de vacunas
- Agendamiento por tipo de servicio
- Promociones en alimentos
```

---

## ⚙️ **CÓMO CONFIGURAR TU RUBRO PERSONALIZADO**

### **Paso 1: Define Tu Menú Principal**

Edita el archivo `bot-config.service.ts` y agrega tu configuración:

```typescript
// Configuración para tu tipo de negocio
const customConfig = {
  industryType: 'OTHER',
  customIndustryName: 'TU_NEGOCIO', // Ej: 'TALLER_MECANICO'
  
  welcomeMessage: `
    🏢 ¡Bienvenido a [Tu Negocio]!
    
    1️⃣ [Opción 1]
    2️⃣ [Opción 2]
    3️⃣ [Opción 3]
    ...
  `,
  
  menuOptions: [
    { id: 1, label: 'Servicio A', handler: 'handleServiceA' },
    { id: 2, label: 'Servicio B', handler: 'handleServiceB' },
    // ...
  ]
};
```

### **Paso 2: Define Tus Flujos de Conversación**

```typescript
// Agrega handlers específicos en whatsapp-web.service.ts

async handleServiceA(userPhone: string, businessId: string) {
  // Tu lógica personalizada
  return 'Respuesta personalizada para Servicio A';
}

async handleServiceB(userPhone: string, businessId: string) {
  // Tu lógica personalizada
  return 'Respuesta personalizada para Servicio B';
}
```

### **Paso 3: Configura Tus Templates de Mensajes**

```typescript
// En bot-config.service.ts

const messageTemplates = {
  welcome: `🏢 ¡Bienvenido a {businessName}!`,
  
  serviceA: `
    🔧 *{serviceName}*
    
    💰 Precio: {price}
    ⏰ Duración: {duration}
    📅 Disponibilidad: {availability}
    
    ¿Deseas agendar? Responde SÍ
  `,
  
  confirmation: `
    ✅ *{serviceType} CONFIRMADO*
    
    📅 {date}
    ⏰ {time}
    📍 {location}
    
    ¡Te esperamos!
  `,
  
  reminder: `
    ⏰ *RECORDATORIO*
    
    Hola {customerName}, te recordamos:
    {serviceType} mañana a las {time}
    
    📍 {location}
  `
};
```

---

## 📊 **FUNCIONALIDADES DISPONIBLES PARA CUALQUIER RUBRO**

### **✅ Base (Siempre disponible):**
- [x] Mensaje de bienvenida personalizado
- [x] Menú de opciones configurables
- [x] Respuestas automáticas
- [x] Transferencia a humano
- [x] Información de contacto
- [x] Ubicación y horarios

### **✅ Avanzadas (Activables según necesidad):**
- [x] Agendamiento de citas
- [x] Sistema de cotizaciones
- [x] Catálogo de productos/servicios
- [x] Carrito de compras
- [x] Seguimiento de pedidos/proyectos
- [x] Recordatorios automáticos
- [x] Sistema de pagos
- [x] Historial de clientes
- [x] Programa de fidelidad
- [x] Encuestas de satisfacción
- [x] Notificaciones push
- [x] Reportes y analytics

---

## 🔧 **EJEMPLO COMPLETO: CONFIGURACIÓN TALLER MECÁNICO**

```typescript
// bot-config.service.ts

const tallerMecanicoConfig = {
  industryType: 'OTHER',
  customName: 'TALLER_MECANICO',
  
  welcomeMessage: `
    🔧 ¡Bienvenido al Taller Mecánico [Nombre]!
    
    ¿En qué podemos ayudarte?
    
    1️⃣ 🔧 Cotizar reparación
    2️⃣ 📅 Agendar revisión
    3️⃣ 🚗 Estado de mi vehículo
    4️⃣ 🛒 Comprar repuestos
    5️⃣ ⏰ Promociones
    6️⃣ 🆘 Emergencia
    7️⃣ 💬 Hablar con mecánico
  `,
  
  handlers: {
    '1': 'cotizarReparacion',
    '2': 'agendarRevision',
    '3': 'estadoVehiculo',
    '4': 'comprarRepuestos',
    '5': 'verPromociones',
    '6': 'emergenciaVehicular',
    '7': 'transferirMecanico'
  },
  
  cotizarReparacion: {
    message: `
      🔧 *COTIZACIÓN DE REPARACIÓN*
      
      ¿Qué tipo de servicio necesitas?
      
      1️⃣ Mantenimiento preventivo
      2️⃣ Reparación de motor
      3️⃣ Transmisión/frenos
      4️⃣ Electricidad/electrónica
      5️⃣ Aire acondicionado
      6️⃣ Pintura y carrocería
      7️⃣ Otro
      
      Describe el problema de tu vehículo:
    `,
    nextStep: 'recopilarInfoVehiculo'
  },
  
  recopilarInfoVehiculo: {
    fields: [
      'Marca y modelo',
      'Año de fabricación',
      'Placa',
      'Kilometraje actual',
      'Descripción del problema',
      'Fotos (si aplica)'
    ],
    nextStep: 'enviarCotizacion'
  },
  
  enviarCotizacion: {
    message: `
      📋 *COTIZACIÓN ENVIADA*
      
      Hemos recibido tu solicitud.
      
      ⏰ Te responderemos en 2-4 horas
      📱 Notificación por WhatsApp
      📧 Detalle al correo
      
      Tu número de solicitud: #{ticketNumber}
    `
  }
};
```

---

## 📊 **Integraciones con Sistema**

### **Base de Datos**
- Tabla: `Business` con `industryType = 'OTHER'`
- Campo: `customConfig` (JSON para configuración personalizada)
- Tablas adicionales según necesidad:
  - `CustomService` - Servicios personalizados
  - `CustomProduct` - Productos personalizados
  - `CustomAppointment` - Citas personalizadas

### **Métodos de Pago Soportados**
- Todos los métodos estándar:
  - Efectivo (CASH)
  - Tarjeta (CARD)
  - Transferencia (TRANSFER)
  - Yape/Plin (DIGITAL_WALLET)

### **Reportes Personalizables**
- Puedes crear reportes específicos para tu negocio:
  - Ventas por servicio/producto
  - Citas agendadas
  - Clientes frecuentes
  - Ingresos mensuales
  - Productividad del equipo

---

## ✅ **Checklist de Configuración Personalizada**

- [x] Definir menú principal
- [x] Crear flujos de conversación
- [x] Configurar mensajes de respuesta
- [x] Establecer handlers para cada opción
- [x] Configurar recordatorios automáticos
- [x] Personalizar templates de mensajes
- [x] Definir campos de información requerida
- [x] Configurar métodos de pago
- [x] Crear reportes específicos
- [x] Probar flujos completos

---

## 💡 **RECOMENDACIONES**

### **Para Negocios que usen el Rubro OTROS:**

1. **Mantén la simplicidad** - No sobrecargues el menú
2. **Sé consistente** - Usa el mismo tono en todos los mensajes
3. **Prueba antes** - Haz pruebas completas antes de lanzar
4. **Recopila feedback** - Pregunta a los usuarios qué les funciona
5. **Itera y mejora** - Ajusta según el comportamiento real

### **Ideas de Negocios para Rubro OTROS:**
- 🚗 Talleres mecánicos
- ✈️ Agencias de viajes
- 💅 Salones de belleza/spa
- 🏋️ Gimnasios/fitness
- 🐕 Veterinarias/pet shops
- 🎭 Centros culturales/teatros
- 🏨 Hoteles/hostales
- 🧹 Servicios de limpieza
- 🔒 Cerrajerías
- 🎸 Escuelas de música
- 🎨 Galerías de arte
- 🚲 Alquiler de bicicletas
- 🏄 Escuelas de surf/deportes
- 🍷 Tiendas de vinos/licores
- 🎮 Cybers/gaming centers
- ...¡cualquier otro negocio!

---

## 🎉 **VENTAJAS DE USAR EL RUBRO OTROS**

✅ **Sin límites** - Puedes crear cualquier flujo
✅ **Personalizable** - Adapta 100% a tu negocio
✅ **Escalable** - Crece con tu empresa
✅ **Soporte completo** - Toda la infraestructura lista
✅ **Integraciones** - Conecta cualquier servicio externo

---

**🏢 Rubro OTROS: 100% Configurable y Listo para Cualquier Negocio 🚀**

*¿No encuentras tu rubro específico? Usa OTROS y personalízalo a tu medida.*
