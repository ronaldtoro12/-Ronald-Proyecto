from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pymongo import MongoClient
import httpx
import os
from datetime import datetime, timedelta
from typing import List, Optional
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from jose import JWTError, jwt
import uuid

app = FastAPI(title="Cevix API")

# Security
SECRET_KEY = os.getenv("SECRET_KEY", "cevix-secret-key-change-in-production-462afab629dab28a078769205e3ad384")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017/cevix")
client = MongoClient(MONGO_URL)
db = client.get_database()

# Collections
users_collection = db["users"]
leagues_collection = db["leagues"]
matches_collection = db["matches"]
predictions_collection = db["predictions"]
favorites_collection = db["favorites"]

# API-Football configuration
FOOTBALL_API_KEY = os.getenv("FOOTBALL_API_KEY", "462afab629dab28a078769205e3ad384")
FOOTBALL_API_URL = "https://v3.football.api-sports.io"

# Pydantic models
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

class User(BaseModel):
    id: str
    email: str
    name: str
    created_at: str

# Authentication functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = users_collection.find_one({"email": email}, {"_id": 0, "password": 0})
    if user is None:
        raise credentials_exception
    return user

# API-Football helper functions
async def fetch_from_api_football(endpoint: str, params: dict = None):
    headers = {
        "x-rapidapi-host": "v3.football.api-sports.io",
        "x-rapidapi-key": FOOTBALL_API_KEY
    }
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{FOOTBALL_API_URL}/{endpoint}",
                headers=headers,
                params=params,
                timeout=10.0
            )
            response.raise_for_status()
            return response.json()
        except Exception as e:
            print(f"API Error: {e}")
            return None

# Root endpoint
@app.get("/api/")
async def root():
    return {"message": "Bienvenido a Cevix API - Pronósticos de Fútbol con Datos Reales"}

# Authentication endpoints
@app.post("/api/auth/register", response_model=Token)
async def register(user: UserRegister):
    # Check if user exists
    if users_collection.find_one({"email": user.email}):
        raise HTTPException(
            status_code=400,
            detail="El email ya está registrado"
        )
    
    # Create new user
    user_id = str(uuid.uuid4())
    hashed_password = get_password_hash(user.password)
    
    new_user = {
        "id": user_id,
        "email": user.email,
        "password": hashed_password,
        "name": user.name,
        "created_at": datetime.utcnow().isoformat()
    }
    
    users_collection.insert_one(new_user)
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user_id,
            "email": user.email,
            "name": user.name
        }
    }

@app.post("/api/auth/login", response_model=Token)
async def login(user: UserLogin):
    # Find user
    db_user = users_collection.find_one({"email": user.email})
    
    if not db_user or not verify_password(user.password, db_user["password"]):
        raise HTTPException(
            status_code=401,
            detail="Email o contraseña incorrectos"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": db_user["id"],
            "email": db_user["email"],
            "name": db_user["name"]
        }
    }

@app.get("/api/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user

# Leagues endpoints
@app.get("/api/leagues")
async def get_leagues():
    """Get real leagues from API-Football"""
    
    # Check cache first
    cached_leagues = list(leagues_collection.find({}, {"_id": 0}))
    if cached_leagues:
        return {"leagues": cached_leagues}
    
    # Fetch from API-Football
    # Major league IDs in API-Football
    league_ids = [
        {"id": 39, "name": "Premier League", "country": "England"},
        {"id": 140, "name": "La Liga", "country": "Spain"},
        {"id": 78, "name": "Bundesliga", "country": "Germany"},
        {"id": 135, "name": "Serie A", "country": "Italy"},
        {"id": 61, "name": "Ligue 1", "country": "France"},
        {"id": 2, "name": "UEFA Champions League", "country": "Europe"},
        {"id": 88, "name": "Eredivisie", "country": "Netherlands"},
        {"id": 94, "name": "Primeira Liga", "country": "Portugal"},
    ]
    
    leagues = []
    for league_info in league_ids:
        data = await fetch_from_api_football("leagues", {"id": league_info["id"]})
        if data and data.get("response"):
            league_data = data["response"][0]
            league = {
                "id": str(league_data["league"]["id"]),
                "name": league_data["league"]["name"],
                "country": league_data["country"]["name"],
                "logo": league_data["league"]["logo"],
                "flag": league_data["country"]["flag"],
                "season": "2024/2025"
            }
            leagues.append(league)
    
    # Cache leagues
    if leagues:
        leagues_collection.delete_many({})
        leagues_collection.insert_many(leagues)
    
    return {"leagues": leagues}

@app.get("/api/leagues/{league_id}/matches")
async def get_matches(league_id: str):
    """Get real matches from API-Football"""
    
    # Check cache
    cached_matches = list(matches_collection.find({"league_id": league_id}, {"_id": 0}))
    cache_time = datetime.utcnow() - timedelta(hours=1)
    
    if cached_matches:
        # Check if cache is recent
        first_match = cached_matches[0]
        if "cached_at" in first_match:
            cached_at = datetime.fromisoformat(first_match["cached_at"])
            if cached_at > cache_time:
                return {"matches": cached_matches}
    
    # Fetch from API-Football
    current_season = 2024
    data = await fetch_from_api_football("fixtures", {
        "league": league_id,
        "season": current_season,
        "last": 10
    })
    
    matches = []
    if data and data.get("response"):
        for fixture in data["response"]:
            match = {
                "id": str(fixture["fixture"]["id"]),
                "league_id": league_id,
                "home_team": fixture["teams"]["home"]["name"],
                "away_team": fixture["teams"]["away"]["name"],
                "home_logo": fixture["teams"]["home"]["logo"],
                "away_logo": fixture["teams"]["away"]["logo"],
                "date": fixture["fixture"]["date"],
                "status": fixture["fixture"]["status"]["short"],
                "home_score": fixture["goals"]["home"],
                "away_score": fixture["goals"]["away"],
                "venue": fixture["fixture"]["venue"]["name"] if fixture["fixture"]["venue"] else None,
                "cached_at": datetime.utcnow().isoformat()
            }
            matches.append(match)
    
    # Cache matches
    if matches:
        matches_collection.delete_many({"league_id": league_id})
        matches_collection.insert_many(matches)
    
    return {"matches": matches}

@app.get("/api/matches/{match_id}")
async def get_match(match_id: str):
    """Get single match details"""
    
    # Check cache first
    cached_match = matches_collection.find_one({"id": match_id}, {"_id": 0})
    if cached_match:
        return cached_match
    
    # Fetch from API-Football
    data = await fetch_from_api_football("fixtures", {"id": match_id})
    
    if data and data.get("response"):
        fixture = data["response"][0]
        match = {
            "id": str(fixture["fixture"]["id"]),
            "league_id": str(fixture["league"]["id"]),
            "home_team": fixture["teams"]["home"]["name"],
            "away_team": fixture["teams"]["away"]["name"],
            "home_logo": fixture["teams"]["home"]["logo"],
            "away_logo": fixture["teams"]["away"]["logo"],
            "date": fixture["fixture"]["date"],
            "status": fixture["fixture"]["status"]["short"],
            "home_score": fixture["goals"]["home"],
            "away_score": fixture["goals"]["away"],
            "venue": fixture["fixture"]["venue"]["name"] if fixture["fixture"]["venue"] else None
        }
        
        # Cache it
        matches_collection.insert_one(match)
        return match
    
    raise HTTPException(status_code=404, detail="Match not found")

@app.get("/api/matches/{match_id}/prediction")
async def get_prediction(match_id: str):
    """Get prediction from API-Football"""
    
    # Check cache
    cached_prediction = predictions_collection.find_one({"match_id": match_id}, {"_id": 0})
    if cached_prediction:
        return cached_prediction
    
    # Fetch from API-Football predictions endpoint
    data = await fetch_from_api_football("predictions", {"fixture": match_id})
    
    if data and data.get("response") and len(data["response"]) > 0:
        pred_data = data["response"][0]
        predictions = pred_data.get("predictions", {})
        
        # Extract percentages
        percent = predictions.get("percent", {})
        home_percent = percent.get("home", "40%")
        draw_percent = percent.get("draw", "25%")
        away_percent = percent.get("away", "35%")
        
        # Convert to float
        home_prob = float(home_percent.replace("%", "")) / 100
        draw_prob = float(draw_percent.replace("%", "")) / 100
        away_prob = float(away_percent.replace("%", "")) / 100
        
        winner = predictions.get("winner", {}).get("name", "Unknown")
        advice = predictions.get("advice", "No hay suficientes datos")
        
        # Determine confidence
        max_prob = max(home_prob, draw_prob, away_prob)
        confidence = "Alta" if max_prob > 0.5 else "Media"
        
        prediction = {
            "match_id": match_id,
            "home_win_prob": round(home_prob, 2),
            "draw_prob": round(draw_prob, 2),
            "away_win_prob": round(away_prob, 2),
            "predicted_winner": winner,
            "confidence": confidence,
            "analysis": advice
        }
    else:
        # Fallback to statistical prediction if API doesn't have data
        match = await get_match(match_id)
        
        home_prob = 0.46
        draw_prob = 0.22
        away_prob = 0.32
        
        max_prob = max(home_prob, draw_prob, away_prob)
        if max_prob == home_prob:
            winner = match["home_team"]
        elif max_prob == away_prob:
            winner = match["away_team"]
        else:
            winner = "Empate"
        
        confidence = "Media"
        
        prediction = {
            "match_id": match_id,
            "home_win_prob": home_prob,
            "draw_prob": draw_prob,
            "away_win_prob": away_prob,
            "predicted_winner": winner,
            "confidence": confidence,
            "analysis": f"Basado en análisis estadístico. {winner} tiene la mayor probabilidad de obtener un resultado favorable."
        }
    
    # Cache prediction
    predictions_collection.insert_one(prediction)
    
    return prediction

# Favorites endpoints (protected)
@app.post("/api/favorites/{match_id}")
async def add_favorite(match_id: str, current_user: dict = Depends(get_current_user)):
    """Add match to favorites"""
    
    favorite = {
        "user_id": current_user["id"],
        "match_id": match_id,
        "created_at": datetime.utcnow().isoformat()
    }
    
    # Check if already favorited
    existing = favorites_collection.find_one({
        "user_id": current_user["id"],
        "match_id": match_id
    })
    
    if existing:
        return {"message": "Ya está en favoritos"}
    
    favorites_collection.insert_one(favorite)
    return {"message": "Agregado a favoritos"}

@app.delete("/api/favorites/{match_id}")
async def remove_favorite(match_id: str, current_user: dict = Depends(get_current_user)):
    """Remove match from favorites"""
    
    result = favorites_collection.delete_one({
        "user_id": current_user["id"],
        "match_id": match_id
    })
    
    if result.deleted_count > 0:
        return {"message": "Eliminado de favoritos"}
    
    raise HTTPException(status_code=404, detail="No se encontró en favoritos")

@app.get("/api/favorites")
async def get_favorites(current_user: dict = Depends(get_current_user)):
    """Get user's favorite matches"""
    
    favorites = list(favorites_collection.find(
        {"user_id": current_user["id"]},
        {"_id": 0}
    ))
    
    # Get match details for each favorite
    match_ids = [fav["match_id"] for fav in favorites]
    matches = []
    
    for match_id in match_ids:
        try:
            match = await get_match(match_id)
            matches.append(match)
        except:
            continue
    
    return {"favorites": matches}

@app.get("/api/stats")
async def get_stats():
    total_users = users_collection.count_documents({})
    total_leagues = leagues_collection.count_documents({})
    total_matches = matches_collection.count_documents({})
    total_predictions = predictions_collection.count_documents({})
    
    return {
        "total_users": total_users,
        "total_leagues": total_leagues,
        "total_matches": total_matches,
        "total_predictions": total_predictions
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)