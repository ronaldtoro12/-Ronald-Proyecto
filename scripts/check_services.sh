#!/bin/bash

# Script para verificar el estado de todos los servicios

echo "========================================"
echo "Verificando servicios de cevix"
echo "========================================"
echo ""

# Verificar MongoDB
echo "1. MongoDB:"
if systemctl is-active --quiet mongod; then
    echo "   ✓ MongoDB está corriendo"
else
    echo "   ✗ MongoDB NO está corriendo"
fi
echo ""

# Verificar Backend
echo "2. Backend (puerto 8001):"
if curl -s http://localhost:8001/api/ > /dev/null; then
    echo "   ✓ Backend está respondiendo"
    curl -s http://localhost:8001/api/ | jq .
else
    echo "   ✗ Backend NO está respondiendo"
fi
echo ""

# Verificar Frontend
echo "3. Frontend (puerto 3000):"
if curl -s http://localhost:3000 > /dev/null; then
    echo "   ✓ Frontend está respondiendo"
else
    echo "   ✗ Frontend NO está respondiendo"
fi
echo ""

# Verificar Supervisor
if command -v supervisorctl &> /dev/null; then
    echo "4. Estado de Supervisor:"
    sudo supervisorctl status
else
    echo "4. Supervisor no está instalado"
fi
echo ""

echo "========================================"
echo "Verificación completada"
echo "========================================"