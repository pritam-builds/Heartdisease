
from math import isfinite
from pathlib import Path

import joblib
import pandas as pd
from flask import Flask, jsonify, render_template, request

# Project directory
BASE_DIR = Path(__file__).resolve().parent

# Model file paths
MODEL_PATH = BASE_DIR / "KNN_heart.pkl"
SCALER_PATH = BASE_DIR / "scaler.pkl"
COLUMNS_PATH = BASE_DIR / "columns.pkl"

app = Flask(__name__)



def predict_heart_risk(values):
    missing_files = [
        path.name
        for path in (MODEL_PATH, SCALER_PATH, COLUMNS_PATH)
        if not path.is_file()
    ]
    if missing_files:
        raise FileNotFoundError(
            "Missing model files: " + ", ".join(missing_files)
        )

    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    expected_columns = joblib.load(COLUMNS_PATH)

    raw_input = {
        "Age": values["age"],
        "RestingBP": values["resting_bp"],
        "Cholesterol": values["cholesterol"],
        "FastingBS": values["fasting_bs"],
        "MaxHR": values["max_hr"],
        "Oldpeak": values["oldpeak"],
        "Sex_" + values["sex"]: 1,
        "ChestPainType_" + values["chest_pain"]: 1,
        "RestingECG_" + values["resting_ecg"]: 1,
        "ExerciseAngina_" + values["exercise_angina"]: 1,
        "ST_Slope_" + values["st_slope"]: 1,
    }

    input_df = pd.DataFrame(
        [[raw_input.get(column, 0) for column in expected_columns]],
        columns=expected_columns,
    )
    scaled_input = scaler.transform(input_df)
    return int(model.predict(scaled_input)[0])


@app.get("/")
def index():
    return render_template("index.html", active_page="home")


@app.get("/assessment")
def assessment():
    return render_template("assessment.html", active_page="assessment")


@app.get("/dashboard")
def dashboard():
    return render_template("dashboard.html", active_page="dashboard")


@app.get("/about")
def about():
    return render_template("about.html", active_page="about")


@app.get("/contact")
def contact():
    return render_template("contact.html", active_page="contact")


@app.post("/predict")
def predict():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error="Please submit the form details and try again."), 400

    try:
        values = {
            "age": int(payload["age"]),
            "resting_bp": int(payload["resting_bp"]),
            "cholesterol": int(payload["cholesterol"]),
            "fasting_bs": int(payload["fasting_bs"]),
            "max_hr": int(payload["max_hr"]),
            "oldpeak": float(payload["oldpeak"]),
            "sex": payload["sex"],
            "chest_pain": payload["chest_pain"],
            "resting_ecg": payload["resting_ecg"],
            "exercise_angina": payload["exercise_angina"],
            "st_slope": payload["st_slope"],
        }
    except (KeyError, TypeError, ValueError):
        return jsonify(error="Some values are missing or invalid. Please check the form."), 400

    limits = {
        "age": (18, 100),
        "resting_bp": (80, 200),
        "cholesterol": (100, 600),
        "fasting_bs": (0, 1),
        "max_hr": (60, 220),
        "oldpeak": (0, 6),
    }
    for key, (minimum, maximum) in limits.items():
        if not isfinite(values[key]) or not minimum <= values[key] <= maximum:
            return jsonify(error=f"{key.replace('_', ' ').capitalize()} is outside the allowed range."), 400

    choices = {
        "sex": {"M", "F"},
        "chest_pain": {"ATA", "NAP", "TA", "ASY"},
        "resting_ecg": {"Normal", "ST", "LVH"},
        "exercise_angina": {"Y", "N"},
        "st_slope": {"Up", "Flat", "Down"},
    }
    for key, allowed in choices.items():
        if values[key] not in allowed:
            return jsonify(error=f"Please select a valid {key.replace('_', ' ')} option."), 400

    try:
        prediction = predict_heart_risk(values)
    except FileNotFoundError as error:
        app.logger.error("%s", error)
        return jsonify(error="Prediction is unavailable. Add the three model files beside app.py."), 503
    except (OSError, ValueError, TypeError, AttributeError, KeyError, EOFError, ImportError):
        app.logger.exception("Heart risk prediction failed")
        return jsonify(error="The prediction could not be completed. Please try again later."), 500

    return jsonify(risk="high" if prediction == 1 else "low")


if __name__ == "__main__":
    app.run(debug=True)
