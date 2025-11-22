#!/bin/bash

# Script para probar todos los endpoints de la API

BASE_URL="http://localhost:8001/api"

echo "========================================"
echo "Probando API de cevix"
echo "========================================"
echo ""

# Test 1: Endpoint raíz
echo "1. Probando endpoint raíz..."
curl -s "$BASE_URL/" | jq .
echo ""
echo ""

# Test 2: Obtener ligas
echo "2. Probando obtención de ligas..."
curl -s "$BASE_URL/leagues" | jq '.leagues | length'
echo "Ligas disponibles:"
curl -s "$BASE_URL/leagues" | jq '.leagues[] | {id, name, country}'
echo ""
echo ""

# Test 3: Obtener partidos de Premier League
echo "3. Probando partidos de Premier League..."
curl -s "$BASE_URL/leagues/PL/matches" | jq '.matches | length'
echo ""
echo ""

# Test 4: Obtener pronóstico de un partido
echo "4. Probando pronóstico..."
curl -s "$BASE_URL/matches/PL_0/prediction" | jq .
echo ""
echo ""

# Test 5: Obtener estadísticas
echo "5. Probando estadísticas generales..."
curl -s "$BASE_URL/stats" | jq .
echo ""
echo ""

echo "========================================"
echo "Pruebas completadas"
echo "========================================"