# cevix Backend

Backend API para la aplicación de pronósticos de fútbol cevix.

## Stack Tecnológico

- **FastAPI**: Framework web moderno
- **MongoDB**: Base de datos NoSQL
- **Python 3.11**: Lenguaje de programación
- **Uvicorn**: Servidor ASGI

## Instalación

### Requisitos
- Python 3.11+
- MongoDB instalado y corriendo

### Setup

```bash
# Crear entorno virtual
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones

# Iniciar servidor
python server.py
```

El servidor estará disponible en `http://localhost:8001`

## API Endpoints

### GET `/api/`
Endpoint de bienvenida

### GET `/api/leagues`
Obtiene todas las ligas disponibles

**Respuesta:**
```json
{
  "leagues": [
    {
      "id": "PL",
      "name": "English Premier League",
      "country": "England",
      "logo": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
      "season": "2024/2025"
    }
  ]
}
```

### GET `/api/leagues/{league_id}/matches`
Obtiene partidos de una liga específica

**Parámetros:**
- `league_id`: ID de la liga (PL, PD, BL1, SA, FL1, etc.)

### GET `/api/matches/{match_id}/prediction`
Obtiene pronóstico de un partido

**Parámetros:**
- `match_id`: ID del partido

### GET `/api/stats`
Obtiene estadísticas generales

## Estructura del Proyecto

```
backend/
├── server.py          # Aplicación FastAPI principal
├── requirements.txt   # Dependencias Python
├── .env              # Variables de entorno
└── .env.example      # Ejemplo de variables de entorno
```

## Variables de Entorno

```env
MONGO_URL=mongodb://localhost:27017/cevix
FOOTBALL_API_KEY=free
FOOTBALL_API_URL=https://api.football-data.org/v4
```

## Testing

```bash
# Probar endpoint de ligas
curl http://localhost:8001/api/leagues

# Probar partidos
curl http://localhost:8001/api/leagues/PL/matches

# Probar pronóstico
curl http://localhost:8001/api/matches/PL_0/prediction
```