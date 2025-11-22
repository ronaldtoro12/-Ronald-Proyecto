# Estructura del Proyecto cevix

```
cevix/
│
├── 📄 README.md                    # Documentación principal
├── 📄 SETUP.md                     # Guía de instalación paso a paso
├── 📄 DEPLOYMENT.md                # Guía de despliegue en producción
├── 📄 API_DOCUMENTATION.md         # Documentación completa de la API
├── 📄 CONTRIBUTING.md              # Guía para contribuidores
├── 📄 CHANGELOG.md                 # Historial de cambios
├── 📄 ROADMAP.md                   # Plan de desarrollo futuro
├── 📄 FAQ.md                       # Preguntas frecuentes
├── 📄 LICENSE                      # Licencia MIT
├── 📄 package.json                 # Scripts y configuración del proyecto
├── 📄 .gitignore                   # Archivos ignorados por git
├── 📄 .editorconfig                # Configuración del editor
├── 📄 .prettierrc                  # Configuración de Prettier
│
├── 📁 backend/                     # Backend FastAPI
│   ├── 📄 README.md                # Documentación del backend
│   ├── 🐍 server.py                # Aplicación FastAPI principal
│   ├── 📄 requirements.txt         # Dependencias Python
│   ├── 📄 .env                     # Variables de entorno (no commitear)
│   └── 📄 .env.example             # Ejemplo de variables de entorno
│
├── 📁 frontend/                    # Frontend React
│   ├── 📄 README.md                # Documentación del frontend
│   ├── 📄 package.json             # Dependencias Node.js
│   ├── 📄 yarn.lock                # Lock file de Yarn
│   ├── 📄 tailwind.config.js       # Configuración de Tailwind CSS
│   ├── 📄 postcss.config.js        # Configuración de PostCSS
│   ├── 📄 .env                     # Variables de entorno (no commitear)
│   ├── 📄 .env.example             # Ejemplo de variables de entorno
│   │
│   ├── 📁 public/                  # Archivos públicos
│   │   └── 📄 index.html           # HTML principal
│   │
│   └── 📁 src/                     # Código fuente React
│       ├── ⚛️ App.js               # Componente principal con rutas
│       ├── 🎨 App.css              # Estilos personalizados
│       ├── ⚛️ index.js             # Entry point de React
│       ├── 🎨 index.css            # Estilos globales + Tailwind
│       └── 🔧 api.js               # Cliente API con Axios
│
└── 📁 scripts/                     # Scripts de utilidad
    ├── 🔧 test_api.sh              # Script para probar API
    ├── 🔧 check_services.sh        # Script para verificar servicios
    └── 🐍 reset_database.py        # Script para resetear base de datos
```

## Componentes Principales

### Backend (FastAPI)
- **server.py**: API completa con endpoints para ligas, partidos y pronósticos
- Sistema de generación de pronósticos estadísticos
- Integración con MongoDB
- CORS configurado para desarrollo

### Frontend (React)
- **App.js**: 
  - `HomePage`: Grid de ligas disponibles
  - `LeaguePage`: Lista de partidos con filtros
  - `MatchPage`: Detalles y pronóstico de partido
- **api.js**: Cliente centralizado para llamadas a la API
- Routing con React Router DOM
- Estilos con Tailwind CSS

### Scripts de Utilidad
- **test_api.sh**: Prueba todos los endpoints de la API
- **check_services.sh**: Verifica estado de servicios
- **reset_database.py**: Limpia la base de datos

## Flujo de Datos

```
Usuario → Frontend (React) → API (FastAPI) → MongoDB
                ↓                    ↓
         Interfaz UI          Pronósticos
```

## Características Clave

✅ **10 Ligas de Fútbol**
✅ **Sistema de Pronósticos**
✅ **Filtros Avanzados**
✅ **Diseño Responsive**
✅ **API RESTful**
✅ **Documentación Completa**

## Tecnologías

### Backend
- Python 3.11
- FastAPI
- MongoDB
- Uvicorn

### Frontend
- React 18
- Tailwind CSS
- React Router DOM
- Axios

### Herramientas
- Yarn
- Supervisor
- Git

## Puertos

- **Frontend**: 3000
- **Backend**: 8001
- **MongoDB**: 27017

## Variables de Entorno

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017/cevix
FOOTBALL_API_KEY=free
FOOTBALL_API_URL=https://api.football-data.org/v4
```

### Frontend (.env)
```
REACT_APP_BACKEND_URL=http://localhost:8001
```
