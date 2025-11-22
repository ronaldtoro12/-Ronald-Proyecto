# Guía de Despliegue - cevix

## 🚀 Despliegue en Producción

### Preparación

1. **Actualizar variables de entorno**

```bash
# Backend .env
MONGO_URL=mongodb://usuario:password@host:27017/cevix
FOOTBALL_API_KEY=tu_api_key_real
FOOTBALL_API_URL=https://api.football-data.org/v4

# Frontend .env
REACT_APP_BACKEND_URL=https://tu-dominio.com/api
```

2. **Construir Frontend**

```bash
cd frontend
yarn build
```

### Opción 1: Despliegue con Docker

#### Crear Dockerfile para Backend

```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8001

CMD ["python", "server.py"]
```

#### Crear Dockerfile para Frontend

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install

COPY . .
RUN yarn build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### docker-compose.yml

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:7
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password
    volumes:
      - mongodb_data:/data/db
    ports:
      - "27017:27017"

  backend:
    build: ./backend
    restart: always
    environment:
      - MONGO_URL=mongodb://admin:password@mongodb:27017/cevix?authSource=admin
    ports:
      - "8001:8001"
    depends_on:
      - mongodb

  frontend:
    build: ./frontend
    restart: always
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  mongodb_data:
```

#### Ejecutar con Docker

```bash
docker-compose up -d
```

### Opción 2: Despliegue con Nginx

#### Configuración de Nginx

```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    # Frontend
    location / {
        root /var/www/cevix/frontend/build;
        try_files $uri /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Opción 3: Despliegue en Servicios Cloud

#### Heroku

**Backend:**
```bash
# Crear Procfile en backend/
web: python server.py

# Deploy
heroku create cevix-backend
heroku addons:create mongolab
git subtree push --prefix backend heroku main
```

**Frontend:**
```bash
# Deploy en Vercel
cd frontend
vercel deploy
```

#### AWS EC2

1. Lanzar instancia EC2 (Ubuntu 22.04)
2. Instalar dependencias:
```bash
sudo apt update
sudo apt install python3.11 python3-pip nodejs npm mongodb
sudo npm install -g yarn
```
3. Clonar repositorio y seguir pasos de SETUP.md
4. Configurar supervisor para mantener servicios corriendo

#### DigitalOcean

1. Crear Droplet (Ubuntu 22.04)
2. Seguir los mismos pasos que AWS EC2
3. Configurar firewall:
```bash
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

### Configuración de HTTPS (SSL)

#### Con Let's Encrypt (Certbot)

```bash
# Instalar certbot
sudo apt install certbot python3-certbot-nginx

# Obtener certificado
sudo certbot --nginx -d tu-dominio.com

# Renovación automática
sudo certbot renew --dry-run
```

## 📦 Variables de Entorno de Producción

### Backend
```env
MONGO_URL=mongodb://usuario:password@host:27017/cevix
FOOTBALL_API_KEY=<tu_api_key>
FOOTBALL_API_URL=https://api.football-data.org/v4
```

### Frontend
```env
REACT_APP_BACKEND_URL=https://api.tu-dominio.com
```

## 🔒 Seguridad

1. **Nunca commitear .env files con credenciales reales**
2. **Usar variables de entorno del sistema o servicios como AWS Secrets Manager**
3. **Configurar firewall apropiadamente**
4. **Usar HTTPS en producción**
5. **Actualizar dependencias regularmente**

## 📊 Monitoreo

### Logs
```bash
# Backend
tail -f /var/log/supervisor/backend.out.log

# Frontend
tail -f /var/log/nginx/access.log
```

### Health Checks
```bash
# Backend
curl https://api.tu-dominio.com/api/

# Frontend
curl https://tu-dominio.com
```

## 🔄 Actualizaciones

```bash
# Backend
cd backend
git pull
pip install -r requirements.txt
sudo supervisorctl restart backend

# Frontend
cd frontend
git pull
yarn install
yarn build
sudo systemctl restart nginx
```