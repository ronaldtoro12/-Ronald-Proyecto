# Preguntas Frecuentes (FAQ) - cevix

## General

### ¿Qué es cevix?

cevix es una aplicación web completa para consultar partidos de fútbol y ver pronósticos estadísticos de las principales ligas del mundo.

### ¿Es gratis?

Sí, actualmente cevix es completamente gratuito y de código abierto.

### ¿Qué ligas están disponibles?

Actualmente tenemos 10 ligas:
- English Premier League
- Spanish La Liga
- German Bundesliga
- Italian Serie A
- French Ligue 1
- UEFA Champions League
- English League Championship
- Scottish Premier League
- Greek Superleague
- Dutch Eredivisie

---

## Pronósticos

### ¿Cómo se generan los pronósticos?

Los pronósticos se basan en un algoritmo estadístico que considera:
- Ventaja de jugar en casa
- Historial de enfrentamientos
- Forma actual de los equipos
- Variaciones aleatorias para simular incertidumbre

### ¿Qué tan precisos son los pronósticos?

Los pronósticos son estimaciones basadas en probabilidades y no garantizan resultados. Son para entretenimiento y referencia, no para apuestas reales.

### ¿Qué significa "Confianza Alta" o "Confianza Media"?

- **Alta**: La probabilidad del resultado predicho es mayor al 50%
- **Media**: La probabilidad del resultado predicho es 50% o menor

---

## Técnico

### ¿Qué tecnologías usa cevix?

**Backend:**
- FastAPI (Python)
- MongoDB
- Uvicorn

**Frontend:**
- React 18
- Tailwind CSS
- React Router
- Axios

### ¿Cómo instalo cevix localmente?

Sigue la guía en `SETUP.md` para instrucciones detalladas de instalación.

### ¿Puedo contribuir al proyecto?

¡Sí! Lee `CONTRIBUTING.md` para guías sobre cómo contribuir.

### ¿Dónde reporto bugs?

Abre un issue en el repositorio de GitHub con:
- Descripción del problema
- Pasos para reproducir
- Screenshots si es posible

---

## Uso de la Aplicación

### ¿Cómo veo partidos de una liga específica?

1. En la página principal, haz clic en la liga que te interesa
2. Verás todos los partidos de esa liga
3. Usa los filtros para ver solo próximos o finalizados

### ¿Cómo veo el pronóstico de un partido?

1. Navega a la liga del partido
2. Haz clic en el partido que te interesa
3. Verás el pronóstico completo con probabilidades

### ¿Puedo ver partidos pasados?

Sí, usa el filtro "Finalizados" en la página de la liga.

---

## API

### ¿Tiene API pública?

Sí, la API es pública y no requiere autenticación. Ver `API_DOCUMENTATION.md` para detalles.

### ¿Cuáles son los endpoints disponibles?

- `GET /api/leagues` - Obtener todas las ligas
- `GET /api/leagues/{id}/matches` - Obtener partidos de una liga
- `GET /api/matches/{id}/prediction` - Obtener pronóstico
- `GET /api/stats` - Obtener estadísticas generales

### ¿Hay límites de tasa?

Actualmente no hay límites de tasa, pero se recomienda no hacer más de 60 peticiones por minuto.

---

## Datos

### ¿De dónde vienen los datos?

Actualmente los datos son generados de forma aleatoria para demostración. En futuras versiones se integrará con APIs de datos reales.

### ¿Con qué frecuencia se actualizan los datos?

Cuando se integre con API real, los datos se actualizarán en tiempo real.

---

## Problemas Comunes

### El backend no inicia

```bash
# Verificar que MongoDB esté corriendo
sudo systemctl status mongod

# Verificar logs
tail -f /var/log/supervisor/backend.err.log
```

### El frontend no carga

```bash
# Verificar que el backend esté corriendo
curl http://localhost:8001/api/

# Limpiar cache y reinstalar
rm -rf node_modules
yarn install
```

### Error de conexión a MongoDB

```bash
# Reiniciar MongoDB
sudo systemctl restart mongod

# Verificar URL en .env
cat backend/.env
```

---

## Contacto y Soporte

### ¿Cómo obtengo ayuda?

1. Revisa esta FAQ
2. Lee la documentación en README.md
3. Busca issues similares en GitHub
4. Abre un nuevo issue si no encuentras solución

### ¿Dónde puedo hacer sugerencias?

Abre un issue en GitHub con la etiqueta `feature-request` o `enhancement`.

---

## Legal

### ¿Qué licencia tiene?

MIT License - ver `LICENSE` para más detalles.

### ¿Puedo usar cevix comercialmente?

Sí, la licencia MIT permite uso comercial. Ver `LICENSE` para detalles completos.