# Guía de Instalación Completa - cevix

## 📦 Requisitos del Sistema

- **Python 3.11+**
- **Node.js 18+**
- **MongoDB** (instalado y corriendo)
- **yarn** (gestor de paquetes)

## 🚀 Instalación Paso a Paso

### 1. Clonar el Repositorio

```bash
git clone <repository-url>
cd cevix
```

### 2. Configurar MongoDB

#### En Linux/Mac:
```bash
# Instalar MongoDB
sudo apt-get install mongodb  # Ubuntu/Debian
brew install mongodb-community  # macOS

# Iniciar MongoDB
sudo systemctl start mongod  # Linux
brew services start mongodb-community  # macOS

# Verificar que está corriendo
sudo systemctl status mongod
```

#### En Windows:
1. Descargar MongoDB desde https://www.mongodb.com/try/download/community
2. Instalar y seguir las instrucciones
3. MongoDB se iniciará automáticamente como servicio

### 3. Configurar Backend

```bash
cd backend

# Crear entorno virtual (recomendado)
python -m venv venv

# Activar entorno virtual
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env
# Editar .env si es necesario (valores por defecto funcionan)
```

### 4. Configurar Frontend

```bash
cd ../frontend

# Instalar yarn si no lo tienes
npm install -g yarn

# Instalar dependencias
yarn install

# Configurar variables de entorno
cp .env.example .env
# La URL por defecto (http://localhost:8001) funciona para desarrollo
```

## ▶️ Iniciar la Aplicación

### Opción 1: Usando Supervisor (Recomendado en producción)

```bash
# Desde la raíz del proyecto
sudo supervisorctl restart all

# Verificar estado
sudo supervisorctl status
```

### Opción 2: Manualmente (Desarrollo)

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # Si usas venv
python server.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
yarn start
```

## 🌐 Acceder a la Aplicación

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8001
- **API Docs**: http://localhost:8001/docs

## ✅ Verificar Instalación

### Probar Backend
```bash
curl http://localhost:8001/api/
curl http://localhost:8001/api/leagues
```

### Probar Frontend
Abrir http://localhost:3000 en tu navegador

## 🐞 Solución de Problemas

### MongoDB no se conecta
```bash
# Verificar que MongoDB está corriendo
sudo systemctl status mongod

# Reiniciar MongoDB
sudo systemctl restart mongod
```

### Puerto ya en uso
```bash
# Backend (puerto 8001)
sudo lsof -i :8001
sudo kill -9 <PID>

# Frontend (puerto 3000)
sudo lsof -i :3000
sudo kill -9 <PID>
```

### Dependencias de Python no se instalan
```bash
# Actualizar pip
pip install --upgrade pip

# Reinstalar dependencias
pip install -r requirements.txt --force-reinstall
```

### Problemas con yarn
```bash
# Limpiar caché
yarn cache clean

# Eliminar node_modules y reinstalar
rm -rf node_modules
yarn install
```

## 📝 Logs

Cuando uses supervisor, los logs estarán en:
```bash
/var/log/supervisor/backend.out.log
/var/log/supervisor/backend.err.log
/var/log/supervisor/frontend.out.log
/var/log/supervisor/frontend.err.log
```

## 🏭 Configuración de Producción

Ver el archivo `DEPLOYMENT.md` para instrucciones de despliegue en producción.