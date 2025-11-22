# Documentación de API - cevix

## Base URL

```
http://localhost:8001/api
```

## Autenticación

Actualmente no se requiere autenticación. En futuras versiones se implementará API keys.

---

## Endpoints

### 1. Endpoint de Bienvenida

**GET** `/api/`

Retorna mensaje de bienvenida.

#### Request
```bash
curl http://localhost:8001/api/
```

#### Response
```json
{
  "message": "Bienvenido a Cevix API - Pronósticos de Fútbol"
}
```

---

### 2. Obtener Ligas

**GET** `/api/leagues`

Retorna todas las ligas disponibles en el sistema.

#### Request
```bash
curl http://localhost:8001/api/leagues
```

#### Response
```json
{
  "leagues": [
    {
      "id": "PL",
      "name": "English Premier League",
      "country": "England",
      "logo": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
      "season": "2024/2025"
    },
    {
      "id": "PD",
      "name": "Spanish La Liga",
      "country": "Spain",
      "logo": "🇪🇸",
      "season": "2024/2025"
    }
    // ... más ligas
  ]
}
```

#### Campos

- `id` (string): Identificador único de la liga
- `name` (string): Nombre completo de la liga
- `country` (string): País de la liga
- `logo` (string): Emoji representativo
- `season` (string): Temporada actual

---

### 3. Obtener Partidos de una Liga

**GET** `/api/leagues/{league_id}/matches`

Retorna todos los partidos de una liga específica.

#### Parámetros

- `league_id` (path): ID de la liga (ej: PL, PD, BL1, SA, FL1)

#### Request
```bash
curl http://localhost:8001/api/leagues/PL/matches
```

#### Response
```json
{
  "matches": [
    {
      "id": "PL_0",
      "league_id": "PL",
      "home_team": "Manchester City",
      "away_team": "Arsenal",
      "home_logo": "⚽",
      "away_logo": "🔴",
      "date": "2025-11-26T12:34:40.410891",
      "status": "SCHEDULED",
      "home_score": null,
      "away_score": null
    },
    {
      "id": "PL_1",
      "league_id": "PL",
      "home_team": "Chelsea",
      "away_team": "Manchester United",
      "home_logo": "🔵",
      "away_logo": "🔴",
      "date": "2025-11-20T12:34:40.410910",
      "status": "FINISHED",
      "home_score": 2,
      "away_score": 1
    }
    // ... más partidos
  ]
}
```

#### Campos

- `id` (string): Identificador único del partido
- `league_id` (string): ID de la liga
- `home_team` (string): Equipo local
- `away_team` (string): Equipo visitante
- `home_logo` (string): Emoji del equipo local
- `away_logo` (string): Emoji del equipo visitante
- `date` (string): Fecha y hora del partido (ISO 8601)
- `status` (string): Estado del partido (`SCHEDULED` | `FINISHED`)
- `home_score` (number | null): Goles del equipo local (null si no ha iniciado)
- `away_score` (number | null): Goles del equipo visitante (null si no ha iniciado)

---

### 4. Obtener Pronóstico de un Partido

**GET** `/api/matches/{match_id}/prediction`

Retorna el pronóstico estadístico de un partido específico.

#### Parámetros

- `match_id` (path): ID del partido (ej: PL_0)

#### Request
```bash
curl http://localhost:8001/api/matches/PL_0/prediction
```

#### Response
```json
{
  "match_id": "PL_0",
  "home_win_prob": 0.46,
  "draw_prob": 0.22,
  "away_win_prob": 0.32,
  "predicted_winner": "Manchester City",
  "confidence": "Media",
  "analysis": "Basado en el análisis estadístico, Manchester City tiene la mayor probabilidad de ganar este encuentro. El equipo local Manchester City tiene un 46% de probabilidad, mientras que Arsenal tiene un 32%. La probabilidad de empate es del 22%."
}
```

#### Campos

- `match_id` (string): ID del partido
- `home_win_prob` (number): Probabilidad de victoria local (0-1)
- `draw_prob` (number): Probabilidad de empate (0-1)
- `away_win_prob` (number): Probabilidad de victoria visitante (0-1)
- `predicted_winner` (string): Resultado predicho
- `confidence` (string): Nivel de confianza (`Alta` | `Media`)
- `analysis` (string): Análisis detallado en español

#### Notas

- La suma de probabilidades siempre es 1.0 (100%)
- Confianza "Alta" cuando probabilidad > 50%
- Confianza "Media" cuando probabilidad ≤ 50%

---

### 5. Obtener Estadísticas Generales

**GET** `/api/stats`

Retorna estadísticas generales del sistema.

#### Request
```bash
curl http://localhost:8001/api/stats
```

#### Response
```json
{
  "total_leagues": 10,
  "total_matches": 100,
  "total_predictions": 50
}
```

#### Campos

- `total_leagues` (number): Total de ligas en el sistema
- `total_matches` (number): Total de partidos registrados
- `total_predictions` (number): Total de pronósticos generados

---

## Códigos de Estado HTTP

- `200 OK`: Petición exitosa
- `404 Not Found`: Recurso no encontrado
- `500 Internal Server Error`: Error del servidor

---

## Ejemplos de Uso

### JavaScript (Axios)

```javascript
import axios from 'axios';

const API_URL = 'http://localhost:8001/api';

// Obtener ligas
const getLeagues = async () => {
  const response = await axios.get(`${API_URL}/leagues`);
  return response.data.leagues;
};

// Obtener partidos
const getMatches = async (leagueId) => {
  const response = await axios.get(`${API_URL}/leagues/${leagueId}/matches`);
  return response.data.matches;
};

// Obtener pronóstico
const getPrediction = async (matchId) => {
  const response = await axios.get(`${API_URL}/matches/${matchId}/prediction`);
  return response.data;
};
```

### Python (requests)

```python
import requests

API_URL = 'http://localhost:8001/api'

# Obtener ligas
response = requests.get(f'{API_URL}/leagues')
leagues = response.json()['leagues']

# Obtener partidos
response = requests.get(f'{API_URL}/leagues/PL/matches')
matches = response.json()['matches']

# Obtener pronóstico
response = requests.get(f'{API_URL}/matches/PL_0/prediction')
prediction = response.json()
```

---

## Rate Limiting

Actualmente no hay límites de tasa. En producción se recomienda implementar rate limiting.

---

## Soporte

Para reportar bugs o solicitar features, abre un issue en el repositorio de GitHub.