# Prompt para Codex

Estoy en `C:\Users\Tibs\clientes-web\`.

Crea el proyecto `travelai-platform-CODEX` con esta estructura:

```powershell
New-Item -ItemType Directory -Force -Path "C:\Users\Tibs\clientes-web\travelai-platform-CODEX\app"
New-Item -ItemType Directory -Force -Path "C:\Users\Tibs\clientes-web\travelai-platform-CODEX\assets\images"
Copy-Item "C:\Users\Tibs\CLAUDE.md" "C:\Users\Tibs\clientes-web\travelai-platform-CODEX\CLAUDE.md" -Force
```

Si `uipro` no está instalado o no existe en el entorno, crea el proyecto manualmente con HTML, CSS y JavaScript estático. No te detengas por esa ausencia.

Crea estos archivos:

## `index.html`
- Landing page de ventas de TravelAI Platform.
- Hero con headline: `Automatiza tu agencia de viajes con IA`.
- Cuatro módulos explicados visualmente: Chatbot, Itinerarios, CRM y Dashboard.
- Tabla o cards de precios:
  - Starter: `$299/mes`
  - Pro: `$599/mes`
  - Enterprise: `$1,200/mes`
- CTA principal: `Ver demo en vivo` que lleve a `/app/dashboard.html`.
- Diseño oscuro, profesional, con acentos azul y turquesa.

## `app/dashboard.html`
- Sidebar con navegación: Dashboard, Chatbot IA, Itinerarios, CRM, Configuración.
- Cuatro cards de métricas con estos datos mock:
  - Consultas hoy: `47`
  - Itinerarios generados: `12`
  - Leads activos: `89`
  - Tasa de conversión: `34%`
- Gráfica de consultas de la semana usando Chart.js.
- Tabla de últimas consultas recientes.

## `app/chatbot.html`
- Interfaz estilo WhatsApp o chat moderno.
- Input funcional con Enter o botón `Enviar`.
- Integración con Anthropic usando el modelo `claude-sonnet-4-20250514`.
- Usa este system prompt:

```text
Eres un asistente experto de agencia de viajes.
Ayudas a cotizar viajes, recomendar destinos, crear itinerarios
y responder dudas sobre visas, clima y presupuestos.
Responde siempre en español, de forma amigable y profesional.
```

- La API key debe salir de una constante:

```js
const ANTHROPIC_API_KEY = 'DEMO_KEY'
```

- Si no hay una API key real o la llamada falla, implementa un modo demo con respuestas mock para que la interfaz siga funcionando.

## `app/itinerario.html`
- Formulario con campos: Destino, Fechas ida/vuelta, Presupuesto, número de personas y Tipo de viaje.
- Al enviar, genera un itinerario completo usando Anthropic o modo demo si no hay clave.
- Muestra salida bien formateada con día a día, actividades, hoteles sugeridos y tips.
- Incluye botones `Copiar itinerario` y `Descargar PDF`.

## `app/crm.html`
- Pipeline Kanban visual con columnas:
  - Nuevo Lead
  - Cotizando
  - Seguimiento
  - Cerrado
- Incluye 5 o 6 cards de ejemplo con nombre, destino y presupuesto.
- Implementa drag & drop entre columnas.
- Agrega botón `Agregar lead`.

## `style.css`
- Estilos globales compartidos.
- Dark mode con fondo `#0a0f1e` y sidebar `#111827`.
- Acento turquesa `#06b6d4`.
- Acento azul `#3b82f6`.
- Usa una tipografía moderna y con intención visual. Recomienda y aplica una opción mejor que la típica fuente por defecto.
- Responsive mobile-first.

## Requisitos de implementación
- Usa HTML, CSS y JavaScript vanilla.
- Mantén una experiencia sólida tanto en desktop como en mobile.
- Si una integración externa no puede funcionar por CORS, clave demo o por ejecutar en archivos estáticos, deja una degradación elegante y explícita dentro de la UI.
- No pidas confirmación intermedia. Construye el MVP completo.

## Al terminar
Ejecuta:

```powershell
git init
git add .
git commit -m "TravelAI Platform - MVP inicial"
gh repo create travelai-platform-CODEX --public --push
```

Si GitHub Pages no queda habilitado automáticamente, indícalo claramente al final en vez de inventar una URL.
