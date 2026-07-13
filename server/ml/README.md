# ML Module

This folder prepares the Python machine learning layer for the Career Guidance backend. No model is trained yet.

## Folder Structure

- `models/`: Stores trained machine learning artifacts after training, such as `.joblib` model files, vectorizers, encoders, and other reusable preprocessing objects.
- `utils/`: Holds reusable Python helper code for data loading, text preprocessing, feature preparation, prediction formatting, and other shared ML utilities.
- `.venv/`: Local Python virtual environment for installing and running the ML module dependencies.
- `requirements.txt`: Lists the Python libraries needed for the first version of the recommendation system.

## Dataset Location

The existing datasets stay in the backend dataset folder:

- `../Datasets/UpdatedResumeDataSet.csv`
- `../Datasets/job_roles.csv`
- `../Datasets/Resume dataset.csv`

These files can later be loaded by training or inference scripts without moving or duplicating them.

## Model Storage

When training is added later, trained model files should be saved in:

```text
server/ml/models/
```

Example future artifacts:

```text
server/ml/models/career_recommendation_model.joblib
server/ml/models/tfidf_vectorizer.joblib
server/ml/models/label_encoder.joblib
```

## Backend Integration Plan

The existing Node.js/Express backend should remain the main API for the React frontend. The ML module can run as a separate FastAPI service that loads trained artifacts from `server/ml/models/` and exposes prediction endpoints.

Expected future flow:

1. The React frontend sends career guidance or resume analysis requests to the existing Node.js backend.
2. The Node.js backend validates the request and forwards only the ML-related payload to the FastAPI ML service.
3. The FastAPI service loads the trained model artifacts from `models/`, performs preprocessing with code from `utils/`, and returns recommendations.
4. The Node.js backend formats the ML response and sends it back to the frontend.

This keeps the current application behavior intact while allowing Python-based ML features to be developed independently.

## Setup

From the `server/ml` folder:

```powershell
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

No dependencies have been installed and no model has been trained as part of this scaffold.
