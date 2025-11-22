# cevix Frontend

Frontend de la aplicación de pronósticos de fútbol cevix.

## Stack Tecnológico

- **React 18**: Framework de interfaz de usuario
- **React Router DOM**: Navegación
- **Tailwind CSS**: Framework de estilos
- **Axios**: Cliente HTTP

## Instalación

### Requisitos
- Node.js 18+
- yarn

### Setup

```bash
# Instalar dependencias
yarn install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con la URL de tu backend

# Iniciar servidor de desarrollo
yarn start
```

La aplicación estará disponible en `http://localhost:3000`

## Scripts Disponibles

### `yarn start`
Inicia el servidor de desarrollo

### `yarn build`
Crea build de producción optimizado

### `yarn test`
Ejecuta las pruebas

## Estructura del Proyecto

```
frontend/
├── public/
│   └── index.html           # HTML principal
├── src/
│   ├── App.js              # Componente principal con routing
│   ├── App.css             # Estilos personalizados
│   ├── index.js            # Entry point
│   └── index.css           # Estilos globales + Tailwind
├── package.json            # Dependencias
├── tailwind.config.js      # Configuración Tailwind
├── postcss.config.js       # Configuración PostCSS
└── .env                    # Variables de entorno
```

## Componentes Principales

### `HomePage`
Muestra grid de ligas disponibles

### `LeaguePage`
Muestra partidos de una liga específica con filtros

### `MatchPage`
Muestra detalles de un partido con pronóstico

## Rutas

- `/` - Página principal con ligas
- `/league/:leagueId` - Partidos de una liga
- `/match/:matchId` - Detalles y pronóstico de un partido

## Configuración de Colores

```javascript
colors: {
  primary: '#1a2332',
  secondary: '#2d3e50',
  accent: '#3dd6a7',
  accentDark: '#2ab88a',
}
```

## Variables de Entorno

```env
REACT_APP_BACKEND_URL=http://localhost:8001
```