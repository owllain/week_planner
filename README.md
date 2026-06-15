# Week Planner 📅

Un planificador semanal corporativo moderno, estético y dinámico diseñado para organizar tus actividades diarias de manera ágil y visual.

## Características 🚀

- **Tablero Kanban Semanal:** Visualiza tu semana completa de Lunes a Domingo.
- **Arrastrar y Soltar (Drag & Drop):** Organiza tus tareas fácilmente moviéndolas entre días con transiciones fluidas.
- **Categorías Personalizadas:** Asigna colores a tus tareas según su tipo:
  - **Monitoreos** (Naranja)
  - **Partitura** (Violeta)
  - **BIDS** (Esmeralda)
  - **Coaching** (Cielo)
  - **Coaching Perfilado** (Ámbar)
  - **Calibración Banco** (Rosa)
  - **Calibración QA** (Pizarra)
  - **Reunión** (Índigo)
  - **Otros** (Rosado/Pink)
- **Gestión de Horas y Prioridades:** Asigna horas de duración y niveles de prioridad (*Baja, Media, Alta, Urgente*) con indicadores visuales distintivos.
- **Persistencia Local:** Tus datos se guardan de forma automática y segura en `localStorage`.
- **Importar y Exportar JSON:** Respalda tus tareas o compártelas fácilmente mediante la importación/exportación de archivos JSON.
- **Diseño Adaptativo (Responsive):** Experiencia de uso fluida en dispositivos móviles, tablets y pantallas de escritorio.

## Tecnologías Utilizadas 🛠️

- **Framework:** Next.js (React + TypeScript)
- **Estilos:** Tailwind CSS v4
- **Gestión de Estado:** Zustand (con middleware de persistencia)
- **Interactividad:** @dnd-kit (DndContext, SortableContext)
- **Iconos:** Lucide React

## Guía de Inicio Rápido 💻

### Requisitos Previos

Asegúrate de tener instalado [Node.js](https://nodejs.org/) (versión 18 o superior).

### Instalación

1. Clona el repositorio:
   ```bash
   git clone https://github.com/owllain/week_planner.git
   cd week_planner
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

4. Abre tu navegador e ingresa a [http://localhost:3000](http://localhost:3000).

## Licencia 📄

Este proyecto está bajo la Licencia MIT.
