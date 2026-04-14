# api.py
from fastapi import FastAPI, File, UploadFile
from fastapi.responses import JSONResponse
from ultralytics import YOLO
import shutil
import uuid
import os

app = FastAPI()

# Charger le modèle entraîné
model = YOLO("best.pt")

# Classes utiles à renvoyer
classes_utiles = {"glass", "metal", "plastic", "trash"}

@app.post("/predict/")
async def predict_image(file: UploadFile = File(...)):
    # Sauvegarde temporaire
    temp_file = f"temp_{uuid.uuid4().hex}.{file.filename.rsplit('.', 1)[-1]}"
    with open(temp_file, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Prédiction
    results = model.predict(temp_file)

    # Extraire classe + confiance
    # Assure-toi que `results[0].probs` existe ; sinon, adapte à `results[0].boxes` ou `results[0].names[cls]`
    pred_index  = results[0].probs.top1
    pred_class  = results[0].names[pred_index]
    confidence  = results[0].probs.top1conf.item()

    # Nettoyage
    try:
        os.remove(temp_file)
    except OSError:
        pass

    # Réponse
    status = "ok" if pred_class in classes_utiles else "ignored"
    return {
        "status":     status,
        "prediction": pred_class,
        "confidence": round(confidence, 4)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "api:app",       # module:app
        host="0.0.0.0", 
        port=8001, 
        reload=True      # reload en dev
    )
        