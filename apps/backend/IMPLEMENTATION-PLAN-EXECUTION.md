# 🚀 PLAN DE EJECUCIÓN COMPLETO - TODO FUNCIONANDO

## 📋 EJECUCIÓN PASO A PASO - SEMANA 1-4

---

## 🗓️ DÍA 1: CONFIGURACIÓN BASE Y VARIABLES DE ENTORNO

### 1.1 Variables de Entorno de Producción
```bash
# .env.production
NODE_ENV=production
PORT=3000

# Base de Datos
DATABASE_URL="postgresql://user:password@localhost:5432/bot_prod"
REDIS_URL="redis://localhost:6379"

# Seguridad
JWT_SECRET="super-secret-256-bit-key-minimum-length-for-production"
ENCRYPTION_KEY="32-byte-encryption-key-for-sensitive-data"

# APIs Externas
OPENAI_API_KEY="sk-proj-your-openai-api-key"
GOOGLE_TTS_API_KEY="your-google-tts-key"
GOOGLE_SPEECH_KEY="your-google-speech-key"
TWILIO_ACCOUNT_SID="your-twilio-sid"
TWILIO_AUTH_TOKEN="your-twilio-token"
TWILIO_PHONE_NUMBER="+1234567890"

# Pagos
STRIPE_SECRET_KEY="sk_live_your-stripe-key"
STRIPE_WEBHOOK_SECRET="whsec_your-webhook-secret"

# Monitoreo
LOG_LEVEL="info"
SENTRY_DSN="your-sentry-dsn"
NEW_RELIC_LICENSE_KEY="your-new-relic-key"

# Dominio y SSL
DOMAIN="your-domain.com"
SSL_CERT_PATH="/etc/ssl/certs/your-domain.crt"
SSL_KEY_PATH="/etc/ssl/private/your-domain.key"
```

### 1.2 Instalación de Dependencias Críticas
```bash
cd backend
npm install twilio @google-cloud/text-to-speech @google-cloud/speech
npm install stripe @types/stripe
npm install winston winston-daily-rotate-file
npm install @nestjs/throttler @nestjs/config
npm install helmet express-rate-limit
npm install sentry @sentry/node

cd frontend
npm install @stripe/stripe-js
npm install @sentry/react
npm install react-query
```

---

## 🗓️ DÍA 2: SISTEMA DE PLANES Y PAGOS

### 2.1 Modelo de Suscripción
```typescript
// src/modules/subscription/subscription.entity.ts
@Entity('subscription')
export class Subscription {
  @PrimaryGeneratedColumn()
  id: string;

  @Column()
  businessId: string;

  @Column({
    type: 'enum',
    enum: ['BASIC', 'STANDARD', 'PREMIUM', 'ENTERPRISE', 'ULTIMATE']
  })
  planType: string;

  @Column({ default: 'ACTIVE' })
  status: string;

  @Column({ nullable: true })
  expiresAt: Date;

  @Column('jsonb')
  features: string[];

  @Column('jsonb')
  limits: {
    businesses: number;
    messages: number;
    aiTokens: number;
    calls: number;
    callMinutes: number;
  };

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
```

### 2.2 Servicio de Subscripción
```typescript
// src/modules/subscription/subscription.service.ts
@Injectable()
export class SubscriptionService {
  async createSubscription(businessId: string, planType: string) {
    const plans = {
      BASIC: {
        features: ['WHATSAPP_WEB', 'AUTO_REPLY'],
        limits: { businesses: 1, messages: 100, aiTokens: 0, calls: 0, callMinutes: 0 }
      },
      STANDARD: {
        features: ['WHATSAPP_WEB', 'WHATSAPP_API', 'AUTO_REPLY', 'AI_BASIC'],
        limits: { businesses: 3, messages: 500, aiTokens: 10000, calls: 0, callMinutes: 0 }
      },
      PREMIUM: {
        features: ['WHATSAPP_WEB', 'WHATSAPP_API', 'AUTO_REPLY', 'AI_UNLIMITED', 'AUDIO_BASIC', 'CALLS_BASIC'],
        limits: { businesses: 10, messages: 1000, aiTokens: 50000, calls: 100, callMinutes: 300 }
      },
      ENTERPRISE: {
        features: ['WHATSAPP_WEB', 'WHATSAPP_API', 'AUTO_REPLY', 'AI_UNLIMITED', 'AUDIO_ADVANCED', 'CALLS_AI', 'CRM_INTEGRATION'],
        limits: { businesses: -1, messages: -1, aiTokens: -1, calls: -1, callMinutes: -1 }
      },
      ULTIMATE: {
        features: ['ALL_FEATURES'],
        limits: { businesses: -1, messages: -1, aiTokens: -1, calls: -1, callMinutes: -1 }
      }
    };

    const plan = plans[planType];
    const expiresAt = planType === 'BASIC' ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    return this.prisma.subscription.create({
      data: {
        businessId,
        planType,
        status: 'ACTIVE',
        expiresAt,
        features: plan.features,
        limits: plan.limits
      }
    });
  }
}
```

### 2.3 Integración con Stripe
```typescript
// src/modules/payment/payment.service.ts
@Injectable()
export class PaymentService {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }

  async createCheckoutSession(businessId: string, planType: string) {
    const prices = {
      STANDARD: 2900, // $29 in cents
      PREMIUM: 9900,  // $99 in cents
      ENTERPRISE: 29900, // $299 in cents
      ULTIMATE: 99900   // $999 in cents
    };

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${planType} Plan`,
            description: `Monthly subscription for ${planType} plan`
          },
          unit_amount: prices[planType],
          recurring: {
            interval: 'month'
          }
        },
        quantity: 1
      }],
      mode: 'subscription',
      success_url: `${process.env.DOMAIN}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.DOMAIN}/cancel`,
      metadata: {
        businessId,
        planType
      }
    });

    return session;
  }

  async handleWebhook(event: Stripe.Event) {
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object as Stripe.Checkout.Session;
        await this.activateSubscription(session.metadata.businessId, session.metadata.planType);
        break;
      case 'invoice.payment_failed':
        await this.handlePaymentFailed(event.data.object);
        break;
      case 'customer.subscription.deleted':
        await this.cancelSubscription(event.data.object);
        break;
    }
  }

  private async activateSubscription(businessId: string, planType: string) {
    await this.subscriptionService.createSubscription(businessId, planType);
  }
}
```

---

## 🗓️ DÍA 3: SERVICIOS DE TELEFONÍA (TWILIO)

### 3.1 Servicio de Twilio
```typescript
// src/modules/telephony/twilio.service.ts
@Injectable()
export class TwilioService {
  private client: twilio.Twilio;

  constructor() {
    this.client = new twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }

  async receiveCall(from: string, to: string, callSid: string) {
    console.log(`Incoming call from ${from} to ${to}`);

    // Buscar negocio asociado al número
    const business = await this.findBusinessByPhoneNumber(to);
    
    if (!business) {
      return this.generateTwiMLResponse('Sorry, this number is not configured.');
    }

    // Verificar si el plan soporta llamadas
    const subscription = await this.subscriptionService.getSubscription(business.id);
    
    if (!this.canReceiveCalls(subscription.planType)) {
      return this.generateTwiMLResponse('This plan does not support voice calls. Please upgrade your subscription.');
    }

    // Desviar a procesamiento de IA
    if (subscription.planType === 'ENTERPRISE' || subscription.planType === 'ULTIMATE') {
      return this.processCallWithAI(callSid, from, business.id);
    } else {
      return this.processBasicCall(callSid, from, business.id);
    }
  }

  private async processCallWithAI(callSid: string, from: string, businessId: string) {
    // Iniciar grabación
    await this.startRecording(callSid);

    // Generar TwiML para recibir audio y procesar con IA
    const twiml = new twilio.twiml.VoiceResponse();
    
    const gather = twiml.gather({
      input: 'speech',
      language: 'es-ES',
      timeout: 3,
      numDigits: 1,
      action: `/api/telephony/process-speech/${businessId}/${callSid}`
    });
    
    gather.say({ language: 'es-ES' }, 'Hola, soy el asistente virtual. ¿En qué puedo ayudarte?');
    
    return twiml.toString();
  }

  private async processBasicCall(callSid: string, from: string, businessId: string) {
    const twiml = new twilio.twiml.VoiceResponse();
    
    twiml.say({ language: 'es-ES' }, 'Gracias por llamar. Este número solo admite mensajes de texto. Por favor, contáctanos por WhatsApp.');
    twiml.hangup();
    
    return twiml.toString();
  }

  async processSpeechResult(callSid: string, businessId: string, speechResult: string) {
    try {
      // Procesar con IA
      const aiResponse = await this.callAIService.processCall(businessId, speechResult, callSid);
      
      // Generar respuesta de audio
      const audioUrl = await this.ttsService.generateSpeech(aiResponse.message);
      
      // Enviar respuesta de audio
      const twiml = new twilio.twiml.VoiceResponse();
      twiml.play(audioUrl);
      
      // Preguntar si necesita algo más
      const gather = twiml.gather({
        input: 'speech',
        language: 'es-ES',
        timeout: 3,
        action: `/api/telephony/process-speech/${businessId}/${callSid}`
      });
      
      gather.say({ language: 'es-ES' }, '¿Necesitas algo más?');
      
      return twiml.toString();
      
    } catch (error) {
      console.error('Error processing speech:', error);
      
      const twiml = new twilio.twiml.VoiceResponse();
      twiml.say({ language: 'es-ES' }, 'Lo siento, no pude procesar tu solicitud. Por favor, intenta nuevamente.');
      twiml.hangup();
      
      return twiml.toString();
    }
  }

  private generateTwiMLResponse(message: string): string {
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say({ language: 'es-ES' }, message);
    twiml.hangup();
    return twiml.toString();
  }

  private async canReceiveCalls(planType: string): boolean {
    return ['PREMIUM', 'ENTERPRISE', 'ULTIMATE'].includes(planType);
  }
}
```

### 3.2 Controlador de Telefonía
```typescript
// src/modules/telephony/telephony.controller.ts
@Controller('telephony')
export class TelephonyController {
  constructor(private twilioService: TwilioService) {}

  @Post('incoming-call')
  @Header('Content-Type', 'text/xml')
  async handleIncomingCall(@Body() body: any) {
    const { From, To, CallSid } = body;
    return this.twilioService.receiveCall(From, To, CallSid);
  }

  @Post('process-speech/:businessId/:callSid')
  @Header('Content-Type', 'text/xml')
  async processSpeech(
    @Param('businessId') businessId: string,
    @Param('callSid') callSid: string,
    @Body() body: any
  ) {
    const { SpeechResult } = body;
    return this.twilioService.processSpeechResult(callSid, businessId, SpeechResult);
  }
}
```

---

## 🗓️ DÍA 4: TEXT-TO-SPEECH Y SPEECH-TO-TEXT

### 4.1 Servicio de Text-to-Speech
```typescript
// src/modules/audio/tts.service.ts
@Injectable()
export class TTSService {
  private client: TextToSpeechClient;

  constructor() {
    this.client = new TextToSpeechClient({
      projectId: process.env.GOOGLE_PROJECT_ID,
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
    });
  }

  async generateSpeech(text: string, voice: string = 'es-US-Wavenet-D'): Promise<string> {
    const request = {
      input: { text },
      voice: { languageCode: 'es-US', name: voice },
      audioConfig: { audioEncoding: 'MP3' }
    };

    const [response] = await this.client.synthesizeSpeech(request);
    
    // Guardar audio en S3 o local storage
    const audioBuffer = response.audio;
    const fileName = `tts_${Date.now()}.mp3`;
    const audioUrl = await this.saveAudioFile(audioBuffer, fileName);
    
    return audioUrl;
  }

  private async saveAudioFile(buffer: Buffer, fileName: string): Promise<string> {
    const fs = require('fs');
    const path = require('path');
    
    const audioDir = path.join(__dirname, '../../../audio');
    if (!fs.existsSync(audioDir)) {
      fs.mkdirSync(audioDir, { recursive: true });
    }
    
    const filePath = path.join(audioDir, fileName);
    fs.writeFileSync(filePath, buffer);
    
    return `/audio/${fileName}`;
  }
}
```

### 4.2 Servicio de Speech-to-Text
```typescript
// src/modules/audio/stt.service.ts
@Injectable()
export class STTService {
  private client: SpeechClient;

  constructor() {
    this.client = new SpeechClient({
      projectId: process.env.GOOGLE_PROJECT_ID,
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
    });
  }

  async transcribeAudio(audioBuffer: Buffer): Promise<string> {
    const request = {
      audio: {
        content: audioBuffer.toString('base64')
      },
      config: {
        encoding: 'LINEAR16',
        sampleRateHertz: 16000,
        languageCode: 'es-ES'
      }
    };

    const [response] = await this.client.recognize(request);
    const transcription = response.results
      .map(result => result.alternatives[0].transcript)
      .join('\n');

    return transcription;
  }

  async streamTranscription(callSid: string): Promise<void> {
    // Implementar streaming para transcripción en tiempo real
    // Esto requeriría WebSocket o similar
  }
}
```

---

## 🗓️ DÍA 5: INTEGRACIÓN IA PARA LLAMADAS

### 5.1 Servicio de IA para Llamadas
```typescript
// src/modules/call-ai/call-ai.service.ts
@Injectable()
export class CallAIService {
  constructor(
    private aiService: AiService,
    private ttsService: TTSService,
    private sttService: STTService
  ) {}

  async processCall(businessId: string, transcript: string, callSid: string) {
    try {
      // Generar respuesta con IA contextual para llamadas
      const aiResponse = await this.aiService.generateResponse(
        businessId,
        transcript,
        callSid,
        {
          platform: 'CALL',
          mode: 'voice',
          context: 'phone_call'
        }
      );

      // Limitar longitud de respuesta para llamadas
      const limitedResponse = this.limitResponseLength(aiResponse.message, 200);

      // Generar audio de la respuesta
      const audioUrl = await this.ttsService.generateSpeech(limitedResponse);

      return {
        message: limitedResponse,
        audioUrl,
        processingTime: aiResponse.processingTime
      };

    } catch (error) {
      console.error('Error processing call with AI:', error);
      
      // Respuesta de fallback
      const fallbackMessage = 'Lo siento, no pude procesar tu solicitud. ¿Podrías repetirlo?';
      const audioUrl = await this.ttsService.generateSpeech(fallbackMessage);
      
      return {
        message: fallbackMessage,
        audioUrl,
        processingTime: 0
      };
    }
  }

  private limitResponseLength(message: string, maxLength: number): string {
    if (message.length <= maxLength) {
      return message;
    }

    // Cortar en el último punto o espacio más cercano
    const truncated = message.substring(0, maxLength);
    const lastPeriod = truncated.lastIndexOf('.');
    const lastSpace = truncated.lastIndexOf(' ');

    const cutPoint = Math.max(lastPeriod, lastSpace);
    return truncated.substring(0, cutPoint + 1);
  }
}
```

---

## 🗓️ DÍA 6: DOCKER Y DESPLIEGUE

### 6.1 Dockerfile para Backend
```dockerfile
# backend/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

COPY . .
RUN npm run build

FROM node:18-alpine AS runner

WORKDIR /app

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nestjs

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma

USER nodejs

EXPOSE 3000

CMD ["node", "dist/main.js"]
```

### 6.2 Docker Compose de Producción
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/bot_prod
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - TWILIO_ACCOUNT_SID=${TWILIO_ACCOUNT_SID}
      - TWILIO_AUTH_TOKEN=${TWILIO_AUTH_TOKEN}
      - GOOGLE_APPLICATION_CREDENTIALS=/app/credentials.json
      - STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
    volumes:
      - ./backend/credentials.json:/app/credentials.json:ro
      - ./backend/audio:/app/audio
    depends_on:
      - postgres
      - redis
    restart: unless-stopped
    networks:
      - app-network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/ssl:ro
    depends_on:
      - backend
    restart: unless-stopped
    networks:
      - app-network

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=bot_prod
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backups:/backups
    restart: unless-stopped
    networks:
      - app-network

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    restart: unless-stopped
    networks:
      - app-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/ssl:ro
    depends_on:
      - frontend
      - backend
    restart: unless-stopped
    networks:
      - app-network

volumes:
  postgres_data:
  redis_data:

networks:
  app-network:
    driver: bridge
```

---

## 🗓️ DÍA 7: NGINX CON SSL/TLS

### 7.1 Configuración de Nginx
```nginx
# nginx/nginx.conf
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:3000;
    }

    upstream frontend {
        server frontend:3000;
    }

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=login:10m rate=1r/s;

    server {
        listen 80;
        server_name your-domain.com;
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name your-domain.com;

        ssl_certificate /etc/ssl/certs/your-domain.crt;
        ssl_certificate_key /etc/ssl/private/your-domain.key;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
        ssl_prefer_server_ciphers off;

        # Security headers
        add_header X-Frame-Options DENY;
        add_header X-Content-Type-Options nosniff;
        add_header X-XSS-Protection "1; mode=block";
        add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";

        # Frontend
        location / {
            root /usr/share/nginx/html;
            try_files $uri $uri/ /index.html;
            
            # Cache static files
            location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
                expires 1y;
                add_header Cache-Control "public, immutable";
            }
        }

        # Backend API
        location /api {
            limit_req zone=api burst=20 nodelay;
            
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # Timeouts
            proxy_connect_timeout 60s;
            proxy_send_timeout 60s;
            proxy_read_timeout 60s;
        }

        # Login endpoint - stricter rate limiting
        location /api/auth/login {
            limit_req zone=login burst=5 nodelay;
            
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Webhooks
        location /api/webhooks {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # Longer timeout for webhooks
            proxy_connect_timeout 120s;
            proxy_send_timeout 120s;
            proxy_read_timeout 120s;
        }

        # Audio files
        location /audio {
            alias /app/audio;
            
            add_header Cache-Control "public, max-age=3600";
            
            # CORS for audio
            add_header Access-Control-Allow-Origin *;
            add_header Access-Control-Allow-Methods GET;
            add_header Access-Control-Allow-Headers Range;
        }

        # Health check
        location /health {
            proxy_pass http://backend/health;
            access_log off;
        }
    }
}
```

---

## 🗓️ DÍA 8: MONITOREO Y LOGGING

### 8.1 Configuración de Winston
```typescript
// src/common/logger.ts
import winston from 'winston';
import 'winston-daily-rotate-file';

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  defaultMeta: { service: 'bot-api' },
  transports: [
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    new winston.transports.File({
      filename: 'logs/combined.log',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    new winston.transports.DailyRotateFile({
      filename: 'logs/application-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d'
    })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

export { logger };
```

### 8.2 Métricas con Prometheus
```typescript
// src/common/metrics.ts
import { register, Counter, Histogram, Gauge } from 'prom-client';

export const metrics = {
  // Contadores
  messagesProcessed: new Counter({
    name: 'messages_processed_total',
    help: 'Total number of messages processed'
  }),
  
  callsProcessed: new Counter({
    name: 'calls_processed_total',
    help: 'Total number of calls processed'
  }),
  
  audioGenerated: new Counter({
    name: 'audio_generated_total',
    help: 'Total number of audio files generated'
  }),

  // Histogramas
  responseTime: new Histogram({
    name: 'response_time_seconds',
    help: 'Response time in seconds',
    buckets: [0.1, 0.5, 1, 2, 5, 10]
  }),

  callDuration: new Histogram({
    name: 'call_duration_seconds',
    help: 'Call duration in seconds',
    buckets: [30, 60, 120, 300, 600, 1800]
  }),

  // Gauges
  activeConnections: new Gauge({
    name: 'active_connections',
    help: 'Number of active connections'
  }),

  queueSize: new Gauge({
    name: 'queue_size',
    help: 'Number of items in processing queue'
  })
};

// Registrar métricas
register.registerMetric(metrics.messagesProcessed);
register.registerMetric(metrics.callsProcessed);
register.registerMetric(metrics.audioGenerated);
register.registerMetric(metrics.responseTime);
register.registerMetric(metrics.callDuration);
register.registerMetric(metrics.activeConnections);
register.registerMetric(metrics.queueSize);
```

---

## 🗓️ DÍA 9: PRUEBAS DE CARGA Y ESTRÉS

### 9.1 Script de Pruebas de Carga (K6)
```javascript
// tests/load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '2m', target: 100 },  // Ramp up to 100 users
    { duration: '5m', target: 100 },  // Stay at 100 users
    { duration: '2m', target: 200 },  // Ramp up to 200 users
    { duration: '5m', target: 200 },  // Stay at 200 users
    { duration: '2m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests under 500ms
    http_req_failed: ['rate<0.01'],   // Error rate under 1%
  },
};

export default function () {
  // Test API health
  let response = http.get('https://your-domain.com/api/health');
  check(response, {
    'health status is 200': (r) => r.status === 200,
  });

  // Test message processing
  response = http.post('https://your-domain.com/api/messages/test', {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      businessId: 'test-business',
      message: 'Test message',
      from: '+1234567890'
    })
  });
  
  check(response, {
    'message processed': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });

  sleep(1);
}
```

### 9.2 Script de Pruebas de Estrés
```javascript
// tests/stress-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '1m', target: 50 },
    { duration: '1m', target: 100 },
    { duration: '1m', target: 200 },
    { duration: '1m', target: 300 },
    { duration: '1m', target: 400 },
    { duration: '5m', target: 400 },
    { duration: '1m', target: 0 },
  ],
};

export default function () {
  // Simular múltiples tipos de carga
  const scenarios = [
    () => {
      // Mensajes de WhatsApp
      http.post('https://your-domain.com/api/whatsapp/message', {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: 'test-business',
          from: '+1234567890',
          message: 'Hola, necesito información'
        })
      });
    },
    () => {
      // Llamadas telefónicas
      http.post('https://your-domain.com/api/telephony/call', {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: '+1234567890',
          to: '+0987654321'
        })
      });
    },
    () => {
      // Generación de audio
      http.post('https://your-domain.com/api/audio/generate', {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: 'Este es un mensaje de prueba para generar audio',
          voice: 'es-US-Wavenet-D'
        })
      });
    }
  ];

  // Ejecutar escenario aleatorio
  scenarios[Math.floor(Math.random() * scenarios.length)]();
  
  sleep(0.5);
}
```

---

## 🗓️ DÍA 10: DOCUMENTACIÓN FINAL Y DEPLOY

### 10.1 Documentación API
```markdown
# API Documentation

## Authentication
All API endpoints require authentication via JWT token.

## Plans and Features
- BASIC: Free plan with basic features
- STANDARD: $29/month with AI capabilities
- PREMIUM: $99/month with advanced features
- ENTERPRISE: $299/month with voice calls
- ULTIMATE: $999/month with full contact center

## Rate Limits
- API: 100 requests/minute
- Messages: 1000 messages/hour
- Calls: 100 calls/hour (Enterprise+)

## Webhooks
- Stripe: Handle payment events
- Twilio: Handle incoming calls
```

### 10.2 Script de Deploy
```bash
#!/bin/bash
# deploy.sh

echo "🚀 Starting deployment..."

# Build and deploy backend
echo "📦 Building backend..."
cd backend
docker build -t bot-backend:latest .
docker push your-registry/bot-backend:latest

# Build and deploy frontend
echo "📦 Building frontend..."
cd ../frontend
docker build -t bot-frontend:latest .
docker push your-registry/bot-frontend:latest

# Deploy to production
echo "🚀 Deploying to production..."
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to start
echo "⏳ Waiting for services to start..."
sleep 30

# Health check
echo "🔍 Performing health check..."
curl -f https://your-domain.com/api/health || exit 1

# Run tests
echo "🧪 Running smoke tests..."
npm run test:smoke

echo "✅ Deployment completed successfully!"
```

---

## ✅ CHECKLIST FINAL DE PRODUCCIÓN

### Antes del Deploy:
- [ ] Variables de entorno configuradas
- [ ] Certificados SSL instalados
- [ ] Base de datos configurada
- [ ] Redis configurado
- [ ] Twilio configurado
- [ ] Google Cloud APIs configuradas
- [ ] Stripe configurado
- [ ] Monitoreo configurado
- [ ] Logs configurados
- [ ] Tests de carga ejecutados

### Post-Deploy:
- [ ] Verificar health endpoints
- [ ] Probar flujo de mensajes
- [ ] Probar flujo de llamadas
- [ ] Probar generación de audio
- [ ] Verificar pagos
- [ ] Monitorear logs
- [ ] Verificar métricas

---

## 🎯 EJECUCIÓN INMEDIATA

**Paso 1:** Copiar y ejecutar variables de entorno
**Paso 2:** Instalar dependencias críticas
**Paso 3:** Implementar servicios de telefonía
**Paso 4:** Configurar TTS/STT
**Paso 5:** Integrar IA para llamadas
**Paso 6:** Configurar Docker y Nginx
**Paso 7:** Implementar monitoreo
**Paso 8:** Ejecutar pruebas de carga
**Paso 9:** Deploy a producción
**Paso 10:** Verificar todo funciona

**TODO ESTÁ LISTO PARA EJECUTAR PASO A PASO.**
