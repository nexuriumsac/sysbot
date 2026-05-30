# 🏠 RUBRO: INMOBILIARIA - DOCUMENTACIÓN DETALLADA

## 📋 **Descripción General**

El rubro **INMOBILIARIA** está diseñado para agencias, brokers y desarrolladores inmobiliarios que necesitan gestionar propiedades, visitas guiadas, cotizaciones, contratos y atención a clientes mediante WhatsApp.

---

## 🎯 **Plan de Respuestas del Bot**

### **1. Mensaje de Bienvenida (Automático)**

```
🏠 ¡Bienvenido a [Nombre de la Inmobiliaria]!

Tu nuevo hogar está a un mensaje de distancia 🏡

1️⃣ 🏠 Buscar propiedades
2️⃣ 💰 Vender mi propiedad
3️⃣ 📅 Agendar visita guiada
4️⃣ 💵 Cotizar alquiler
5️⃣ 📋 Trámites y documentación
6️⃣ 💬 Hablar con un asesor

Responde con el número de la opción que deseas.
```

---

### **2. Flujos de Conversación por Funcionalidad**

#### **🏠 OPCIÓN 1: Buscar Propiedades**

**Disparadores:** casa, departamento, alquilar, comprar, propiedad, buscar, ver

**Flujo del Bot:**
```
🏠 *BUSCAR PROPIEDADES*

¿Qué tipo de operación buscas?

1️⃣ 🏠 Comprar
2️⃣ 🔑 Alquilar
3️⃣ 🏢 Venta de terrenos
4️⃣ 🏗️ Proyectos en preventa
5️⃣ 🏭 Locales comerciales
```

**Filtros de búsqueda:**
```
📍 *UBICACIÓN PREFERIDA*

¿En qué zona/districto buscas?
• Miraflores
• San Isidro
• La Molina
• Surco
• San Borja
• Miraflores
• [Otras zonas]

Escribe el nombre de la zona:
```

**Tipo de propiedad:**
```
🏠 *TIPO DE PROPIEDAD*

1️⃣ Departamento
2️⃣ Casa
3️⃣ Duplex
4️⃣ Penthouse
5️⃣ Oficina
6️⃣ Local comercial
7️⃣ Terreno
8️⃣ Quinta/Vacacional

Responde con el número:
```

**Rango de precios:**
```
💰 *PRESUPUESTO*

¿Cuál es tu rango de precios?

COMPRA:
1️⃣ $100k - $150k
2️⃣ $150k - $250k
3️⃣ $250k - $500k
4️⃣ $500k - $1M
5️⃣ Más de $1M

ALQUILER:
6️⃣ $500 - $800
7️⃣ $800 - $1,200
8️⃣ $1,200 - $2,000
9️⃣ Más de $2,000

Responde con el número:
```

**Características deseadas:**
```
✨ *CARACTERÍSTICAS*

¿Qué características buscas?

🏠 Dormitorios:
• 1 dormitorio
• 2 dormitorios
• 3 dormitorios
• 4+ dormitorios

🚗 Estacionamiento: Sí / No
🏊 Piscina: Sí / No
🐕 Pet-friendly: Sí / No
♿ Acceso discapacitados: Sí / No

Especifica tus preferencias:
```

**Resultados de búsqueda:**
```
📋 *RESULTADOS ENCONTRADOS: 5 propiedades*

🏠 *PROPIEDAD #1*
📍 Miraflores, Lima
🏠 Departamento 2 dormitorios
💵 Precio: $180,000 (venta)
📐 85 m²
🚗 1 estacionamiento

🖼️ [Ver fotos]
📍 [Ver ubicación]
📅 [Agendar visita]

---

🏠 *PROPIEDAD #2*
📍 San Isidro, Lima
🏠 Casa 3 dormitorios
💵 Precio: $320,000 (venta)
📐 150 m² + jardín
🚗 2 estacionamientos
🏊 Piscina

Ver más propiedades: Responde MÁS
```

---

#### **💰 OPCIÓN 2: Vender Mi Propiedad**

**Disparadores:** vender, tasación, evaluar, precio de mi casa, cotizar venta

**Flujo del Bot:**
```
💰 *VENDER TU PROPIEDAD*

¡Excelente decisión! Te ayudaremos a vender rápido y al mejor precio.

📋 *INFORMACIÓN REQUERIDA:*

1️⃣ Ubicación exacta
2️⃣ Tipo de propiedad
3️⃣ Metraje (m²)
4️⃣ Dormitorios / Baños
5️⃣ Antigüedad
6️⃣ Estado de conservación
7️⃣ Precio esperado (opcional)

¿Comenzamos? Responde COMENZAR
```

**Recopilación de datos:**
```
📍 *UBICACIÓN*

¿Dónde está ubicada la propiedad?
• Dirección completa
• Distrito
• Referencias

Envía la ubicación:
```

**Detalles de la propiedad:**
```
🏠 *DETALLES DE LA PROPIEDAD*

¿Qué tipo de propiedad es?
• Departamento
• Casa
• Terreno
• Local comercial
• Oficina

¿Cuántos m² aproximadamente?
¿Cuántos dormitorios y baños?
¿Año de construcción?

Cuéntame los detalles:
```

**Tasación virtual:**
```
📸 *TASACIÓN VIRTUAL*

Para darte un precio estimado, necesito fotos de:
1️⃣ Fachada exterior
2️⃣ Sala/comedor
3️⃣ Dormitorios principales
4️⃣ Cocina
5️⃣ Baños
6️⃣ Áreas comunes (si aplica)

📷 Envía las fotos ahora:
```

**Propuesta de venta:**
```
📊 *ANÁLISIS DE MERCADO*

Según datos de propiedades similares en tu zona:

💵 *PRECIO SUGERIDO:* $285,000 - $310,000

📈 *Tendencia del mercado:*
• Precio promedio en zona: $295k
• Tiempo estimado de venta: 45-60 días
• Demanda: ALTA

💼 *NUESTROS SERVICIOS:*
✅ Tasación profesional
✅ Fotografía profesional
✅ Publicación en portales
✅ Gestión de visitas
✅ Negociación con compradores
✅ Trámite de documentos

📞 *Asesor asignado:* [Nombre]
Te contactará en 24 horas.
```

---

#### **📅 OPCIÓN 3: Agendar Visita Guiada**

**Disparadores:** visita, ver, recorrido, conocer, ir a ver, tour

**Flujo del Bot:**
```
📅 *AGENDAR VISITA GUIADA*

🏠 Propiedad: [Dirección/ID de propiedad]

📅 ¿Para qué fecha prefieres?
📆 Formato: DD/MM/AAAA
(Disponible: Lunes a Domingo)
```

**Horarios disponibles:**
```
⏰ *HORARIOS DISPONIBLES*

📅 Sábado, 18 de Mayo

🕐 Mañana:
• 10:00 AM ✅
• 11:00 AM ✅
• 12:00 PM ✅

🕐 Tarde:
• 3:00 PM ✅
• 4:00 PM ✅
• 5:00 PM ⏳ (Último cupo)

🌙 Noche (solo iluminadas):
• 6:00 PM - 8:00 PM ✅

Responde con la hora:
```

**Confirmación:**
```
✅ *VISITA CONFIRMADA*

🏠 Propiedad: [Dirección completa]
👨‍💼 Asesor: [Nombre del agente]
📞 Teléfono asesor: [Número]

📅 Fecha: Sábado, 18 de Mayo
⏰ Hora: 10:00 AM
📍 Punto de encuentro: Puerta principal
⏳ Duración estimada: 30-45 min

📝 *Recordatorios:*
• Llegar 5 minutos antes
• Traje DNI
• Opcional: Cámara para fotos
• Preguntar por áreas comunes

🚗 *Estacionamiento:*
Estacionamiento visitantes disponible

❌ *Cancelar/Reagendar:* Responde CANCELAR
```

---

#### **💵 OPCIÓN 4: Cotizar Alquiler**

**Disparadores:** alquilar, rentar, mensualidad, cuánto cuesta alquilar

**Respuesta:**
```
💵 *COTIZACIÓN DE ALQUILER*

¿Qué tipo de propiedad deseas alquilar?

🏠 DEPARTAMENTOS:
• 1 dormitorio: $500 - $900
• 2 dormitorios: $800 - $1,400
• 3 dormitorios: $1,200 - $2,000
• Penthouse: $2,500 - $5,000

🏡 CASAS:
• 2 dormitorios: $900 - $1,500
• 3 dormitorios: $1,300 - $2,500
• 4+ dormitorios: $2,000 - $4,000

🏢 OFICINAS:
• Coworking: $200 - $500/mes
• Privada pequeña: $500 - $1,000
• Privada grande: $1,000 - $2,500

💼 *INCLUYE:*
• Mantenimiento (generalmente)
• Agua
• Gas

❌ *NO INCLUYE:*
• Luz eléctrica
• Internet
• Cable

📝 *REQUISITOS:*
• 1 mes de adelanto
• 1 mes de garantía
• Contrato mínimo 6 meses
• DNI y recibo de sueldo/declaración

¿Deseas ver opciones disponibles? Responde VER
```

---

#### **📋 OPCIÓN 5: Trámites y Documentación**

**Disparadores:** contrato, escrituras, trámite, documento, legal, abogado, minuta

**Respuesta:**
```
📋 *TRÁMITES INMOBILIARIOS*

¿Qué tipo de trámite necesitas?

1️⃣ 📝 Contrato de compraventa
2️⃣ 📄 Minuta de compraventa
3️⃣ 🏛️ Trámite registral (SUNARP)
4️⃣ 💰 Declaración de impuestos
5️⃣ 🏦 Préstamo hipotecario
6️⃣ ⚖️ Asesoría legal
7️⃣ 📊 Tasación oficial
8️⃣ 🔍 Estudio de títulos

Responde con el número:
```

**Información sobre contratos:**
```
📝 *CONTRATO DE COMPRAVENTA*

✅ *INCLUYE:*
• Redacción de contrato
• Revisión legal
• Coordinación con notario
• Asesoría en cláusulas
• Protección al comprador/vendedor

💵 *COSTOS ESTIMADOS:*
• Minuta: $300 - $800
• Registro SUNARP: $150 - $400
• Notario: $200 - $500
• Impuestos (Alcabala): 3% del valor

⏱️ *TIEMPO ESTIMADO:*
• Contrato: 3-5 días
• Registro completo: 15-30 días

📞 *Asesor legal asignado:*
Te contactará en 24 horas.
```

---

## 🔔 **Recordatorios Automáticos**

### **Recordatorio de Visita (Día anterior)**
```
⏰ *RECORDATORIO DE VISITA*

Hola [Nombre], te recordamos tu visita programada:

📅 Mañana, [Fecha]
⏰ [Hora]
🏠 [Dirección de propiedad]
👨‍💼 Asesor: [Nombre]
📞 [Teléfono del asesor]

🚗 *Indicaciones para llegar:*
[Instrucciones específicas]

❌ *Cancelar:* Responde CANCELAR
```

### **Seguimiento Post-Visita**
```
📋 *SEGUIMIENTO DE VISITA*

Hola [Nombre], espero que la visita haya sido de tu interés.

🏠 Propiedad visitada: [Dirección]

🤔 *¿Qué te pareció?*
1️⃣ Me interesa, quiero hacer una oferta
2️⃣ Me gustó, pero tengo dudas
3️⃣ No cumplió mis expectativas
4️⃣ Quiero ver otras opciones

Responde con el número:
```

---

## 💰 **Calculadoras Automáticas**

### **Calculadora Hipotecaria**
```
🏦 *CALCULADORA HIPOTECARIA*

💵 Precio de propiedad: $250,000
💰 Cuota inicial (30%): $75,000
💳 Préstamo: $175,000

📊 *CUOTAS MENSUALES:*
• 10 años: $1,850/mes
• 15 años: $1,420/mes
• 20 años: $1,180/mes

💡 *Incluye:*
• Interés (8% anual aprox.)
• Seguro de desgravamen
• Seguro de inmueble

📞 *Pre-aprobación:*
Habla con nuestros asesores bancarios.
```

---

## 📊 **Integraciones con Sistema**

### **Base de Datos**
- Tabla: `Business` con `industryType = 'REAL_ESTATE'`
- Tabla: `Property` para propiedades
- Tabla: `Appointment` para visitas
- Tabla: `Inquiry` para consultas
- Tabla: `Contract` para contratos

### **Métodos de Pago Soportados**
- Transferencia bancaria (TRANSFER)
- Financiamiento hipotecario (MORTGAGE)
- Efectivo (CASH)
- Tarjeta (CARD)

### **Reportes Disponibles**
- Propiedades vendidas/alquiladas
- Visitas realizadas
- Conversiones
- Ingresos por comisiones
- Tiempos de venta promedio

---

## 📝 **Ejemplos de Conversaciones**

### **Conversación 1: Búsqueda de Departamento**
```
👤 Cliente: Busco departamento para alquilar
🤖 Bot: 🏠 *BUSCAR PROPIEDADES*
      ¿Qué operación buscas?
      1. Comprar
      2. Alquilar ←
      
👤 Cliente: 2
🤖 Bot: 📍 ¿En qué zona?

👤 Cliente: Miraflores
🤖 Bot: 🏠 ¿Tipo? 1. Departamento

👤 Cliente: 1
🤖 Bot: 💰 ¿Presupuesto mensual?

👤 Cliente: 1000 dolares
🤖 Bot: 📋 *3 propiedades encontradas*
      🏠 Depa 2 dorm - $950 - Av. Larco
      🏠 Depa 1 dorm - $850 - Calle Berlin
      🏠 Depa 2 dorm - $1000 - Malecon
      
👤 Cliente: Quiero ver el de Malecon
🤖 Bot: 📅 ¿Agendar visita?
      📸 ¿Ver fotos?
      📍 ¿Ver ubicación?
```

---

## ✅ **Checklist de Funcionalidades**

- [x] Búsqueda de propiedades
- [x] Filtros por zona, precio, tipo
- [x] Venta de propiedades
- [x] Tasación virtual
- [x] Visitas guiadas agendadas
- [x] Cotización de alquileres
- [x] Trámites y documentación
- [x] Asesoría legal
- [x] Calculadora hipotecaria
- [x] Seguimiento post-visita
- [x] Recordatorios automáticos
- [x] Múltiples métodos de pago

---

**🏠 Rubro Inmobiliaria: 100% Configurado y Listo para Producción 🚀**
