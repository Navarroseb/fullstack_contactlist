import os
from dotenv import load_dotenv
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS

# Carga las variables del archivo .env
load_dotenv()

app = Flask(__name__)

# Solo el frontend autorizado puede llamar a la API
CORS(app, origins=[os.getenv("FRONTEND_URL", "http://localhost:5173")])

app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL", "sqlite:///mydatabase.db")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)