#!/usr/bin/env python3
"""
Script para resetear la base de datos de cevix
"""

import os
from pymongo import MongoClient

def reset_database():
    # Conectar a MongoDB
    mongo_url = os.getenv("MONGO_URL", "mongodb://localhost:27017/cevix")
    client = MongoClient(mongo_url)
    db = client.get_database()
    
    print("Reseteando base de datos de cevix...")
    
    # Eliminar todas las colecciones
    collections = ["leagues", "matches", "predictions"]
    
    for collection_name in collections:
        count = db[collection_name].count_documents({})
        db[collection_name].delete_many({})
        print(f"✓ Eliminados {count} documentos de '{collection_name}'")
    
    print("\n¡Base de datos reseteada exitosamente!")
    print("Los datos se regenerarán automáticamente al iniciar el servidor.")
    
    client.close()

if __name__ == "__main__":
    reset_database()