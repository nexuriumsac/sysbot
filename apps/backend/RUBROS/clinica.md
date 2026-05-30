# 🏥 RUBRO: CLÍNICA - DOCUMENTACIÓN DETALLADA

## 📋 **Descripción General**

El rubro **CLÍNICA** está diseñado para centros médicos, consultorios, farmacias y servicios de salud que necesitan gestionar citas médicas, recetas, historial de pacientes y atención mediante WhatsApp.

---

## 🎯 **Plan de Respuestas del Bot**

### **1. Mensaje de Bienvenida (Automático)**

```
🏥 ¡Bienvenido a [Nombre de la Clínica]!

Tu salud es nuestra prioridad. ¿En qué puedo ayudarte?

1️⃣ 📅 Agendar cita médica
2️⃣ 💊 Consultar farmacia
3️⃣ 📋 Resultados de exámenes
4️⃣ 👨‍⚕️ Especialidades disponibles
5️⃣ ⏰ Horarios de atención
6️⃣ 🚑 Emergencias
7️⃣ 💬 Hablar con un humano

Responde con el número de la opción que deseas.
```

---

### **2. Flujos de Conversación por Funcionalidad**

#### **📅 OPCIÓN 1: Agendar Cita Médica**

**Disparadores:** cita, médico, doctor, consulta, agendar, ver a

**Flujo del Bot:**
```
📅 *AGENDAR CITA MÉDICA*

👨‍⚕️ *ESPECIALIDADES DISPONIBLES:*

1️⃣ Medicina General
2️⃣ Pediatría
3️⃣ Cardiología
4️⃣ Dermatología
5️⃣ Ginecología
6️⃣ Nutrición
7️⃣ Psicología
8️⃣ Odontología

¿Con qué especialidad necesitas tu cita?
Responde con el número o nombre:
```

**Después de seleccionar especialidad:**
```
👨‍⚕️ *CARDIOLOGÍA*

📅 ¿Para qué fecha necesitas tu cita?
📆 Formato: DD/MM/AAAA
(Disponible: Lunes a Sábados)
```

**Selección de hora:**
```
⏰ *HORARIOS DISPONIBLES - CARDIOLOGÍA*

📅 Martes, 15 de Mayo

🕐 Mañana:
• 9:00 AM - Disponible
• 10:30 AM - Disponible
• 12:00 PM - Ocupado

🕐 Tarde:
• 3:00 PM - Disponible
• 4:30 PM - Disponible

Responde con la hora que prefieras:
```

**Datos del paciente:**
```
📝 *DATOS DEL PACIENTE*

¿Es tu primera visita?
1️⃣ Sí, soy paciente nuevo
2️⃣ No, ya he venido antes

📋 Por favor, proporciona:
• Nombre completo
• DNI/Documento de identidad
• Teléfono
• Motivo de consulta (opcional)
```

**Confirmación de cita:**
```
✅ *CITA CONFIRMADA*

🏥 [Nombre de la Clínica]
👨‍⚕️ Dr. [Nombre del Médico]
📋 Especialidad: Cardiología

📅 Fecha: Martes, 15 de Mayo
⏰ Hora: 10:30 AM
📍 Consultorio: #305, 3er piso

📝 *Recordatorios:*
• Llegar 15 minutos antes
• Traer DNI y tarjeta de seguro
• Ayuno de 8 horas (si aplica)
• Traer estudios previos (si los tiene)

📞 Contacto: [Teléfono]

❌ *Para cancelar:* Responde CANCELAR
```

---

#### **💊 OPCIÓN 2: Consultar Farmacia**

**Disparadores:** farmacia, medicina, remedio, pastillas, receta, precio, stock

**Respuesta del Bot:**
```
💊 *FARMACIA [Nombre de la Clínica]*

🕐 Horario: 24 horas
📞 Teléfono: [Número]

¿Qué necesitas?

1️⃣ Buscar medicamento
2️⃣ Consultar precio
3️⃣ Verificar stock/disponibilidad
4️⃣ Validar receta médica
5️⃣ Solicitar delivery de medicinas
6️⃣ Ver medicamentos de patente/genéricos
```

**Búsqueda de medicamento:**
```
🔍 *BUSCAR MEDICAMENTO*

Escribe el nombre del medicamento o principio activo:
(Ejemplo: Paracetamol, Ibuprofeno, etc.)
```

**Resultado de búsqueda:**
```
💊 *RESULTADOS PARA: Paracetamol*

1️⃣ *Tylenol 500mg* (Patente)
   💵 $15.00 - 20 tabletas
   📦 Stock: Disponible

2️⃣ *Paracetamol Genérico 500mg*
   💵 $8.00 - 20 tabletas
   📦 Stock: Disponible

3️⃣ *Panadol Forte* (Patente)
   💵 $18.00 - 20 tabletas
   📦 Stock: 5 unidades

💡 *Prescripción:* No requiere receta
⚠️ *Advertencia:* Máximo 8 tabletas al día

¿Deseas agregar alguno al carrito?
```

**Validación de receta:**
```
📄 *VALIDACIÓN DE RECETA*

Envía una foto de tu receta médica y la validaremos:
- Debe estar firmada por médico colegiado
- Fecha de emisión (válida 30 días)
- Nombre del paciente visible

📷 Envía la foto ahora:
```

---

#### **📋 OPCIÓN 3: Resultados de Exámenes**

**Disparadores:** resultados, exámenes, laboratorio, análisis, estudios, rayos x

**Flujo del Bot:**
```
📋 *RESULTADOS DE EXÁMENES*

Para consultar tus resultados necesito:

🔍 Número de orden de laboratorio
   (Ejemplo: LAB-123456)
   
O también puedes usar:
• DNI del paciente
• Fecha de toma de muestra

📝 Ingresa tu número de orden:
```

**Resultados disponibles:**
```
✅ *RESULTADOS LISTOS*

📋 Orden: LAB-123456
👤 Paciente: [Nombre]
📅 Fecha de exámen: 10/05/2024
📅 Resultados listos: 12/05/2024

📄 *Exámenes incluidos:*
✅ Hemograma completo
✅ Glucosa en ayunas
✅ Perfil lipídico
✅ Creatinina

📥 *Descargar resultados:*
[Enlace seguro - válido 7 días]

🔒 Los resultados son confidenciales.
```

**Resultados NO disponibles:**
```
⏳ *RESULTADOS EN PROCESO*

📋 Orden: LAB-123456
📅 Fecha de toma: 10/05/2024
⏰ Tiempo estimado: 24-48 horas

📞 Te notificaremos cuando estén listos.

💡 *Estado actual:* En análisis de laboratorio
```

---

#### **👨‍⚕️ OPCIÓN 4: Especialidades Disponibles**

**Disparadores:** especialidades, médicos, doctores, qué tienen, áreas

**Respuesta:**
```
👨‍⚕️ *ESPECIALIDADES MÉDICAS*

🩺 *Medicina General*
👨‍⚕️ Dr. García - Lun, Mié, Vie
👩‍⚕️ Dra. López - Mar, Jue, Sáb
💵 Consulta: $50.00

👶 *Pediatría*
👩‍⚕️ Dra. Martínez - Lun a Vie
💵 Consulta: $60.00

❤️ *Cardiología*
👨‍⚕️ Dr. Rodríguez - Mar y Jue
💵 Consulta: $80.00

🩹 *Dermatología*
👩‍⚕️ Dra. Fernández - Mié y Sáb
💵 Consulta: $70.00

👩 *Ginecología*
👩‍⚕️ Dra. Sánchez - Lun, Mié, Vie
💵 Consulta: $70.00

🥗 *Nutrición*
👩‍⚕️ Nut. Ramírez - Mar y Jue
💵 Consulta: $60.00

🧠 *Psicología*
👨‍⚕️ Lic. Torres - Lun a Sáb
💵 Consulta: $60.00

🦷 *Odontología*
👨‍⚕️ Dr. Castro - Lun a Vie
💵 Consulta: $50.00

📅 *Para agendar:* Responde AGENDAR
```

---

#### **⏰ OPCIÓN 5: Horarios de Atención**

**Disparadores:** horario, hora, abierto, cierran, atienden, cuándo

**Respuesta:**
```
⏰ *HORARIOS DE ATENCIÓN*

🏥 *CONSULTA EXTERNA*
📅 Lunes a Viernes: 8:00 AM - 8:00 PM
📅 Sábados: 8:00 AM - 2:00 PM
📅 Domingos: Cerrado

🚑 *EMERGENCIAS*
🚨 24 horas, todos los días
📞 Teléfono: [Emergencias]

💊 *FARMACIA*
🌙 24 horas, todos los días

🔬 *LABORATORIO*
📅 Lunes a Sábado: 7:00 AM - 5:00 PM
📅 Domingo: 8:00 AM - 12:00 PM

📞 *Central de citas:* [Teléfono]
🌐 *Web:* [Sitio web]
```

---

#### **🚑 OPCIÓN 6: Emergencias**

**Disparadores:** emergencia, urgente, accidente, grave, morir, dolor fuerte

**Respuesta INMEDIATA:**
```
🚨 *EMERGENCIA*

Si es una emergencia de vida o muerte:

📞 *LLAMA INMEDIATAMENTE:*
🚑 Emergencias: [Teléfono]
🚑 Ambulancia: 106
🚑 Bomberos: 116
🚑 Policía: 105

⚠️ *No esperes por WhatsApp en casos graves*

🆘 *Triage por WhatsApp:*
Describe los síntomas brevemente y te direccionamos:

1️⃣ Dolor de pecho / dificultad para respirar
2️⃣ Accidente / traumatismo
3️⃣ Fiebre alta (más de 39°C)
4️⃣ Dolor abdominal severo
5️⃣ Sangrado abundante
6️⃣ Convulsiones
7️⃣ Otro

Responde con el número de emergencia:
```

---

## 🔔 **Recordatorios Automáticos**

### **Recordatorio de Cita (24 horas antes)**
```
⏰ *RECORDATORIO DE CITA MÉDICA*

Hola [Nombre], te recordamos tu cita para mañana:

📅 Fecha: [Fecha]
⏰ Hora: [Hora]
👨‍⚕️ Especialidad: [Especialidad]
👨‍⚕️ Médico: Dr./Dra. [Nombre]
📍 Consultorio: #[Número]

📝 *Preparación:*
• Traer DNI y seguro
• [Instrucciones específicas según especialidad]

❌ *Para cancelar:* Responde CANCELAR
✅ *Confirmar asistencia:* Responde CONFIRMAR
```

### **Recordatorio de Toma de Medicamentos**
```
💊 *RECORDATORIO DE MEDICAMENTO*

Hora de tomar:
• [Nombre del medicamento] - [Dosis]
• [Instrucciones: antes/después de comida]

⏰ Próxima toma: [Hora]

✅ *Confirmar toma:* Responde OK
```

---

## 📊 **Integraciones con Sistema**

### **Base de Datos**
- Tabla: `Business` con `industryType = 'CLINIC'`
- Tabla: `Appointment` para citas médicas
- Tabla: `MedicalRecord` para historial
- Tabla: `Prescription` para recetas
- Tabla: `LaboratoryResult` para exámenes

### **Métodos de Pago Soportados**
- Efectivo
- Tarjeta (CARD)
- Seguro médico (INSURANCE)
- Transferencia (TRANSFER)

### **Reportes Disponibles**
- Citas por especialidad
- Pacientes atendidos
- Exámenes procesados
- Recetas emitidas
- Ingresos por consultas

---

## 📝 **Ejemplos de Conversaciones**

### **Conversación 1: Agendar Cita**
```
👤 Paciente: Quiero agendar una cita con el doctor
🤖 Bot: 📅 *AGENDAR CITA MÉDICA*
      👨‍⚕️ ¿Qué especialidad necesitas?
      1. Medicina General
      2. Cardiología...
      
👤 Paciente: Cardiología
🤖 Bot: 📅 ¿Para qué fecha?

👤 Paciente: Para el martes
🤖 Bot: ⏰ Horarios disponibles: 9:00 AM, 10:30 AM...

👤 Paciente: 10:30
🤖 Bot: 📝 Necesito tus datos: Nombre completo y DNI

👤 Paciente: Juan Pérez, DNI 12345678
🤖 Bot: ✅ *CITA CONFIRMADA*
      📅 Martes 10:30 AM
      👨‍⚕️ Dr. Rodríguez - Cardiología
      📍 Consultorio #305
```

### **Conversación 2: Consultar Medicamento**
```
👤 Paciente: Tienen paracetamol?
🤖 Bot: 💊 *FARMACIA*
      Sí, tenemos:
      • Tylenol 500mg - $15.00
      • Genérico 500mg - $8.00
      
👤 Paciente: Cuál me recomiendas?
🤖 Bot: 💡 Ambos son efectivos.
      El genérico tiene el mismo principio activo
      y cuesta $7 menos.
      
👤 Paciente: Entonces el genérico
🤖 Bot: 🛒 ¿Deseas agregarlo al carrito?
      ¿Necesitas algo más?
```

---

## ✅ **Checklist de Funcionalidades**

- [x] Agendar citas médicas
- [x] Especialidades múltiples
- [x] Farmacia y medicamentos
- [x] Resultados de exámenes
- [x] Horarios de atención
- [x] Emergencias 24/7
- [x] Recordatorios de citas
- [x] Recordatorios de medicamentos
- [x] Validación de recetas
- [x] Historial médico
- [x] Delivery de medicinas
- [x] Triage de emergencias
- [x] Múltiples métodos de pago

---

**🏥 Rubro Clínica: 100% Configurado y Listo para Producción 🚀**
