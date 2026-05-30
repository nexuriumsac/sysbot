# 🍽️ RUBRO: RESTAURANTE - DOCUMENTACIÓN DETALLADA

## 📋 **Descripción General**

El rubro **RESTAURANTE** está diseñado para negocios gastronómicos que necesitan gestionar reservas, pedidos, menús y atención al cliente mediante WhatsApp.

---

## 🎯 **Plan de Respuestas del Bot**

### **1. Mensaje de Bienvenida (Automático)**

```
🍽️ ¡Bienvenido a [Nombre del Restaurante]!

¿En qué puedo ayudarte hoy?

1️⃣ 🍽️ Ver menú del día
2️⃣ 📅 Reservar mesa
3️⃣ 🛵 Pedido a domicilio
4️⃣ ⏰ Horarios de atención
5️⃣ 📍 Ubicación
6️⃣ 💬 Hablar con un humano

Responde con el número de la opción que deseas.
```

---

### **2. Flujos de Conversación por Funcionalidad**

#### **🍽️ OPCIÓN 1: Ver Menú del Día**

**Disparadores:** menú, carta, platos, comida, qué tienen

**Respuesta del Bot:**
```
🍽️ *MENÚ DEL DÍA*

*ENTRADAS*
🥗 Ensalada César - $12.00
🍲 Sopa del día - $8.00

*PLATOS FUERTES*
🥩 Filete a la parrilla - $25.00
🍝 Pasta Alfredo - $18.00
🍗 Pollo a la brasa - $20.00

*BEBIDAS*
🥤 Gaseosa - $3.00
🍺 Cerveza - $5.00
🍷 Vino tinto - $8.00

¿Te gustaría hacer un pedido o reservar una mesa?
```

**Acciones disponibles:**
- Mostrar imágenes de platos
- Permitir agregar al carrito
- Ofrecer recomendaciones

---

#### **📅 OPCIÓN 2: Reservar Mesa**

**Disparadores:** reserva, mesa, cita, disponible, lugar

**Flujo del Bot:**
```
📅 *RESERVA DE MESA*

¿Para qué fecha necesitas la reserva?
📆 Formato: DD/MM/AAAA
(Ejemplo: 15/05/2024)
```

**Siguiente paso:**
```
⏰ ¿A qué hora?
🕐 Opciones disponibles:
• 12:00 PM
• 2:00 PM  
• 7:00 PM
• 9:00 PM

Responde con la hora que prefieras.
```

**Luego:**
```
👥 ¿Cuántas personas?
🪑 Mesas disponibles para 2, 4, 6 u 8 personas.
```

**Confirmación:**
```
✅ *RESERVA CONFIRMADA*

📅 Fecha: 15/05/2024
⏰ Hora: 7:00 PM
👥 Personas: 4
🪑 Mesa: #12

📍 Dirección: [Dirección del restaurante]
📞 Teléfono: [Teléfono]

*Instrucciones:*
• Llegar 10 minutos antes
• Se mantendrá la mesa por 15 minutos
• Cancelaciones con 2 horas de anticipación

¿Necesitas algo más? 🍽️
```

**Integraciones:**
- Guardar reserva en base de datos
- Enviar recordatorio 2 horas antes
- Notificar al restaurante
- Bloquear mesa en sistema

---

#### **🛵 OPCIÓN 3: Pedido a Domicilio**

**Disparadores:** pedido, domicilio, delivery, llevar, recoger

**Flujo del Bot:**
```
🛵 *PEDIDO A DOMICILIO*

¿Deseas:
1️⃣ Ver menú completo
2️⃣ Buscar por categoría
3️⃣ Ver promociones
4️⃣ Repetir pedido anterior
```

**Proceso de pedido:**
```
🛒 *TU PEDIDO*

1. Filete a la parrilla - $25.00
2. Gaseosa - $3.00

Subtotal: $28.00
Delivery: $2.00
*Total: $30.00*

📍 ¿Dónde te lo llevamos?
Envía tu ubicación o dirección completa:
```

**Confirmación de pago:**
```
💳 *MÉTODOS DE PAGO*

1️⃣ Efectivo (pago contra entrega)
2️⃣ Transferencia bancaria
3️⃣ Yape / Plin
4️⃣ Tarjeta de crédito/débito

Selecciona tu método de pago:
```

**Seguimiento:**
```
📦 *ESTADO DEL PEDIDO*

⏳ 7:00 PM - Pedido recibido
👨‍🍳 7:05 PM - En preparación
🚚 7:25 PM - En camino
📍 7:40 PM - Entregado

Tiempo estimado: 30-40 minutos
```

---

#### **⏰ OPCIÓN 4: Horarios de Atención**

**Disparadores:** horario, hora, abierto, cierran, atienden, cuándo

**Respuesta:**
```
⏰ *HORARIOS DE ATENCIÓN*

🗓️ Lunes a Viernes:
🕐 Almuerzo: 12:00 PM - 4:00 PM
🕕 Cena: 7:00 PM - 11:00 PM

🗓️ Sábados:
🕐 12:00 PM - 11:00 PM

🗓️ Domingos:
🕐 12:00 PM - 5:00 PM

🎉 *Días festivos:*
Consultar disponibilidad

📞 Reservas: [Teléfono]
```

---

#### **📍 OPCIÓN 5: Ubicación**

**Disparadores:** dónde están, ubicación, dirección, mapa, llegar

**Respuesta:**
```
📍 *UBICACIÓN*

[Nombre del Restaurante]
📍 Dirección: [Dirección completa]
🗺️ Google Maps: [Enlace]

🚗 *Cómo llegar:*
• Estacionamiento disponible
• Frente al parque principal
• A 2 cuadras del mall

📱 Abrir en Google Maps 👆
```

---

#### **💬 OPCIÓN 6: Hablar con Humano**

**Disparadores:** humano, persona, agente, ayuda, problema, queja

**Respuesta:**
```
💬 *ATENCIÓN PERSONALIZADA*

Te estamos transfiriendo con uno de nuestros asistentes.
⏳ Tiempo estimado: 2-3 minutos

Mientras tanto, puedo ayudarte con:
• Consultar tu reserva
• Cancelar un pedido
• Ver promociones

¿Qué necesitas? 🤔
```

---

## 🔔 **Recordatorios Automáticos**

### **Recordatorio de Reserva (2 horas antes)**
```
⏰ *RECORDATORIO DE RESERVA*

Hola [Nombre], te recordamos que tienes una reserva:

📅 Hoy a las [Hora]
👥 [Número] personas
🪑 Mesa #[Número]

📍 [Dirección]

*Confirmar asistencia:*
✅ Sí, asistiré
❌ Cancelar reserva
```

### **Recordatorio de Pedido (30 minutos antes)**
```
🛵 *TU PEDIDO ESTÁ EN CAMINO*

Llegada estimada: 7:40 PM
Repartidor: Juan Pérez
Teléfono: +51 999 999 999

Por favor, ten el dinero listo 💵
```

---

## 🎁 **Promociones y Marketing**

### **Promociones Activas**
```
🎁 *PROMOCIONES DEL DÍA*

• 🍕 Pizza familiar + gaseosa 2L: $35.00
• 🍔 2x1 en hamburguesas (martes)
• 🥂 20% descuento en cenas románticas
• 🎂 Cumpleaños: Postre gratis

*Válido hasta:* 31/05/2024
```

### **Programa de Fidelidad**
```
⭐ *PROGRAMA DE FIDELIDAD*

🎉 ¡Felicidades! Tienes [X] puntos acumulados.

🏆 Recompensas disponibles:
• 100 pts = Descuento 10%
• 200 pts = Plato gratis
• 500 pts = Cena para 2

💡 Cada $1 = 1 punto
```

---

## 📊 **Integraciones con Sistema**

### **Base de Datos**
- Tabla: `Business` con `industryType = 'RESTAURANT'`
- Tabla: `Appointment` para reservas
- Tabla: `Order` para pedidos
- Tabla: `Menu` para platos

### **Métodos de Pago Soportados**
- Efectivo
- Tarjeta (CARD)
- Transferencia (TRANSFER)
- Yape/Plin (DIGITAL_WALLET)

### **Reportes Disponibles**
- Ventas por día/semana/mes
- Platos más vendidos
- Horarios pico
- Clientes frecuentes
- Reservas canceladas

---

## 🚨 **Manejo de Errores**

### **Mesa No Disponible**
```
😔 Lo siento, no tenemos mesas disponibles para esa hora.

💡 *Alternativas:*
• 6:00 PM (Mesa #8)
• 8:30 PM (Mesa #5)
• 9:00 PM (Mesa #12)

¿Alguna de estas opciones te funciona?
```

### **Pedido Fuera de Horario**
```
⏰ Nuestro servicio de delivery cierra a las 10:00 PM.

🕕 Podemos programar tu pedido para mañana:
• Almuerzo: 12:00 PM
• Cena: 7:00 PM
```

---

## 📝 **Ejemplos de Conversaciones Completas**

### **Conversación 1: Reserva Exitosa**
```
👤 Cliente: Hola, quiero reservar una mesa
🤖 Bot: 📅 *RESERVA DE MESA*
      ¿Para qué fecha necesitas la reserva?
      
👤 Cliente: Para mañana
🤖 Bot: ⏰ ¿A qué hora?
      🕐 Opciones disponibles...
      
👤 Cliente: 8 PM
🤖 Bot: 👥 ¿Cuántas personas?

👤 Cliente: 4 personas
🤖 Bot: ✅ *RESERVA CONFIRMADA*
      📅 Fecha: Mañana 7:00 PM
      👥 4 personas - Mesa #12
```

### **Conversación 2: Pedido a Domicilio**
```
👤 Cliente: Quiero pedir una pizza
🤖 Bot: 🍕 Tenemos estas opciones:
      • Peperoni - $25.00
      • Hawaiana - $23.00
      • Vegetariana - $24.00
      
👤 Cliente: La de peperoni
🤖 Bot: 🛒 Agregado al carrito. ¿Algo más?

👤 Cliente: Una gaseosa
🤖 Bot: 📍 ¿Dónde te lo llevamos?

👤 Cliente: Av. Principal 123
🤖 Bot: 💳 Total: $28.00
      ¿Método de pago?
      
👤 Cliente: Efectivo
🤖 Bot: ✅ *PEDIDO CONFIRMADO*
      Llegada estimada: 30-40 min
```

---

## ✅ **Checklist de Funcionalidades**

- [x] Reservas de mesas
- [x] Pedidos a domicilio
- [x] Menú digital
- [x] Horarios de atención
- [x] Ubicación y dirección
- [x] Transferencia a humano
- [x] Recordatorios automáticos
- [x] Programa de fidelidad
- [x] Promociones
- [x] Múltiples métodos de pago
- [x] Seguimiento de pedidos
- [x] Historial de compras

---

**🍽️ Rubro Restaurante: 100% Configurado y Listo para Producción 🚀**
