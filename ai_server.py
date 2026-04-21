from flask import Flask, request, jsonify
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor

app = Flask(__name__)

# 🔥 STEP 1: TRAINING DATA (replace later with Firebase export)
data = pd.DataFrame({
    "distance": [50, 100, 150, 200, 250, 300],
    "speed": [40, 35, 50, 30, 45, 25],
    "hour": [9, 14, 18, 20, 11, 22],
    "traffic": [1, 0.8, 1.5, 1.7, 1.2, 0.6],
    "delay": [60, 120, 140, 220, 180, 300]  # minutes
})

X = data[["distance", "speed", "hour", "traffic"]]
y = data["delay"]

# 🧠 MODEL (high-level AI)
model = RandomForestRegressor(n_estimators=100)
model.fit(X, y)

print("✅ AI Model Trained")

# 🚀 STEP 2: PREDICTION API
@app.route('/predict', methods=['POST'])
def predict():

    input_data = request.json

    distance = input_data["distance"]
    speed = input_data["speed"]
    hour = input_data["hour"]

    # 🧠 dynamic traffic estimation
    if 8 <= hour <= 11 or 17 <= hour <= 21:
        traffic = 1.5
    elif hour >= 22 or hour <= 5:
        traffic = 0.7
    else:
        traffic = 1.0

    features = np.array([[distance, speed, hour, traffic]])

    predicted_delay = model.predict(features)[0]

    return jsonify({
        "predicted_delay": round(float(predicted_delay), 2),
        "traffic_factor": traffic,
        "model": "RandomForestRegressor"
    })

# 🚀 RUN SERVER
if __name__ == "__main__":
    app.run(debug=True, port=5000)