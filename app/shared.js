const ANTHROPIC_API_KEY = "DEMO_KEY";
const ANTHROPIC_MODEL = "claude-sonnet-4-20250514";
const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const TRAVEL_SYSTEM_PROMPT = `Eres un asistente experto de agencia de viajes.
Ayudas a cotizar viajes, recomendar destinos, crear itinerarios
y responder dudas sobre visas, clima y presupuestos.
Responde siempre en español, de forma amigable y profesional.`;

function sanitizeHTML(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function fetchClaudeReply(userMessage, maxTokens = 700) {
  if (!ANTHROPIC_API_KEY || ANTHROPIC_API_KEY === "DEMO_KEY") {
    throw new Error("DEMO_MODE");
  }

  const response = await fetch(ANTHROPIC_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: maxTokens,
      system: TRAVEL_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: userMessage
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`ANTHROPIC_ERROR_${response.status}`);
  }

  const data = await response.json();
  return data.content?.map((item) => item.text).join("\n").trim() || "No hubo respuesta.";
}

function demoTravelReply(message) {
  const lower = message.toLowerCase();
  if (lower.includes("visa") || lower.includes("visado")) {
    return "Para validar visas necesito origen y destino, pero como guía inicial te recomiendo revisar vigencia de pasaporte, requisitos sanitarios y tiempo máximo de estancia antes de emitir la cotización.";
  }
  if (lower.includes("jap") || lower.includes("tokio")) {
    return "Para Japón te sugeriría una ruta Tokio, Kioto y Osaka de 8 a 10 días, priorizando transporte en JR Pass, hoteles 3 a 4 estrellas y actividades culturales combinadas con tiempo libre.";
  }
  return "Puedo ayudarte a cotizar destinos, sugerir itinerarios y resolver dudas de presupuesto. Si quieres una propuesta más precisa, compárteme destino, fechas y presupuesto aproximado.";
}

function buildDemoItinerary(details) {
  return `Itinerario sugerido para ${details.destino}

Fechas: ${details.fechaIda} al ${details.fechaVuelta}
Presupuesto estimado: ${details.presupuesto}
Viajeros: ${details.personas}
Tipo de viaje: ${details.tipoViaje}

Día 1
- Llegada al destino y traslado privado al hotel sugerido.
- Check-in en hotel 4 estrellas bien ubicado.
- Paseo ligero por la zona y cena de bienvenida.

Día 2
- Recorrido panorámico por los puntos más emblemáticos.
- Almuerzo en restaurante local recomendado.
- Tarde libre para compras o actividades opcionales.

Día 3
- Experiencia destacada alineada al tipo de viaje.
- Recomendación de hotel boutique o upgrade según presupuesto.
- Tips prácticos de transporte, clima y horarios.

Día 4
- Actividad flexible para cerrar el viaje sin prisas.
- Traslado al aeropuerto.

Hoteles sugeridos
- Opción confort: hotel céntrico 4 estrellas con desayuno.
- Opción premium: hotel boutique con amenidades y concierge.

Tips
- Contratar seguro de viaje.
- Confirmar políticas de equipaje y cancelación.
- Reservar actividades clave con anticipación.`;
}

function initDashboardChart() {
  const canvas = document.getElementById("weeklyChart");
  if (!canvas || typeof Chart === "undefined") {
    return;
  }

  new Chart(canvas, {
    type: "line",
    data: {
      labels: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
      datasets: [
        {
          label: "Consultas",
          data: [18, 26, 31, 29, 35, 42, 47],
          borderColor: "#06b6d4",
          backgroundColor: "rgba(6, 182, 212, 0.18)",
          fill: true,
          tension: 0.35,
          pointBackgroundColor: "#3b82f6",
          pointRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: "#dbeafe"
          }
        }
      },
      scales: {
        x: {
          ticks: { color: "#9db4d1" },
          grid: { color: "rgba(148, 163, 184, 0.08)" }
        },
        y: {
          ticks: { color: "#9db4d1" },
          grid: { color: "rgba(148, 163, 184, 0.08)" }
        }
      }
    }
  });
}

function appendChatMessage(role, text) {
  const chatWindow = document.getElementById("chatWindow");
  if (!chatWindow) {
    return;
  }

  const article = document.createElement("article");
  article.className = `chat-message ${role}`;
  article.innerHTML = `<p>${sanitizeHTML(text)}</p>`;
  chatWindow.appendChild(article);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function initChatbot() {
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");

  if (!form || !input) {
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message) {
      return;
    }

    appendChatMessage("user", message);
    input.value = "";

    try {
      const reply = await fetchClaudeReply(message, 500);
      appendChatMessage("assistant", reply);
    } catch (error) {
      const reply = error.message === "DEMO_MODE"
        ? demoTravelReply(message)
        : "No fue posible conectar con la API en este entorno. Te dejo una respuesta demo para continuar la presentación.";
      appendChatMessage("assistant", reply);
    }
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
}

function initItinerary() {
  const form = document.getElementById("itineraryForm");
  const result = document.getElementById("itineraryResult");
  const copyButton = document.getElementById("copyItinerary");
  const downloadButton = document.getElementById("downloadPdf");

  if (!form || !result || !copyButton || !downloadButton) {
    return;
  }

  let currentText = "";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const details = Object.fromEntries(formData.entries());
    result.textContent = "Generando itinerario...";

    const prompt = `Crea un itinerario de viaje completo con salida día a día, hoteles sugeridos y tips prácticos para:
Destino: ${details.destino}
Fechas: ${details.fechaIda} al ${details.fechaVuelta}
Presupuesto: ${details.presupuesto}
Viajeros: ${details.personas}
Tipo de viaje: ${details.tipoViaje}`;

    try {
      currentText = await fetchClaudeReply(prompt, 1000);
    } catch (error) {
      currentText = buildDemoItinerary(details);
    }

    result.innerHTML = `<pre>${sanitizeHTML(currentText)}</pre>`;
  });

  copyButton.addEventListener("click", async () => {
    if (!currentText) {
      return;
    }

    await navigator.clipboard.writeText(currentText);
    copyButton.textContent = "Copiado";
    setTimeout(() => {
      copyButton.textContent = "Copiar itinerario";
    }, 1500);
  });

  downloadButton.addEventListener("click", () => {
    if (!currentText) {
      return;
    }

    window.print();
  });
}

function initCRM() {
  const lists = Array.from(document.querySelectorAll(".kanban-list"));
  const addLeadButton = document.getElementById("addLead");
  let draggedCard = null;

  function wireCard(card) {
    card.addEventListener("dragstart", () => {
      draggedCard = card;
      card.classList.add("dragging");
    });

    card.addEventListener("dragend", () => {
      card.classList.remove("dragging");
      draggedCard = null;
    });
  }

  document.querySelectorAll(".kanban-card").forEach((card) => {
    if (!card.dataset.wired) {
      wireCard(card);
      card.dataset.wired = "true";
    }
  });

  lists.forEach((list) => {
    list.addEventListener("dragover", (event) => {
      event.preventDefault();
    });

    list.addEventListener("drop", (event) => {
      event.preventDefault();
      if (draggedCard) {
        list.appendChild(draggedCard);
      }
    });
  });

  if (addLeadButton) {
    if (addLeadButton.dataset.wired) {
      return;
    }

    addLeadButton.dataset.wired = "true";
    addLeadButton.addEventListener("click", () => {
      const list = document.querySelector('[data-column="Nuevo Lead"] .kanban-list');
      if (!list) {
        return;
      }

      const card = document.createElement("div");
      card.className = "kanban-card";
      card.draggable = true;
      card.innerHTML = `
        <span class="kanban-tag">Nuevo</span>
        <h4>Lead nuevo</h4>
        <p>Destino: Lisboa</p>
        <p>Presupuesto: $2,100</p>
      `;
      list.prepend(card);
      wireCard(card);
      card.dataset.wired = "true";
    });
  }
}

window.TravelAIDemo = {
  initDashboardChart,
  initChatbot,
  initItinerary,
  initCRM
};
