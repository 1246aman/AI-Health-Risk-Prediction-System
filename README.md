# 🏥 AI Health Risk & Disease Severity Prediction System

An end-to-end Machine Learning and FastAPI application that predicts a patient's **Health Score** and **Disease Severity** using clinical, lifestyle, and demographic information.

The project combines multiple Machine Learning models, feature engineering, interactive visualizations, and a modern FastAPI web application to assist healthcare professionals in early risk assessment.

---

# 🚀 Features

- Predict Health Score (Regression)
- Predict Disease Severity (Classification)
- Patient Risk Factor Detection
- Interactive FastAPI Dashboard
- Responsive HTML/CSS/JavaScript Frontend
- Model Comparison
- Feature Importance Visualization
- Confusion Matrix
- Exploratory Data Analysis
- Patient Clustering

---

# 📊 Dataset

- Total Records : **97,297**
- Training Records : **50,000**
- Features : **31**
- Target Variables
  - Health Score
  - Disease Severity

---

# 🧠 Machine Learning Models

## Regression Models

- Linear Regression
- Decision Tree Regressor
- Random Forest Regressor
- XGBoost Regressor ✅ Best Model

## Classification Models

- Logistic Regression
- Decision Tree
- Random Forest
- XGBoost Classifier ✅ Best Model

---

# 📈 Model Performance

## Regression

| Metric | Score |
|---------|-------|
| MAE | 0.5906 |
| RMSE | 0.7618 |
| R² Score | **0.997** |

---

## Classification

| Metric | Score |
|---------|-------|
| Accuracy | **91.83%** |
| Precision | 93.13% |
| Recall | 91.83% |
| Weighted F1 | **91.91%** |

---

# 📊 Exploratory Data Analysis

The project includes

- Disease Severity Distribution
- Health Score Distribution
- Correlation Heatmap
- Smoking vs Health Score
- Glucose vs HbA1c
- Lifestyle Analysis
- Feature Importance
- Confusion Matrix
- Patient Clustering
- Model Comparison Charts

---

# ⚙️ Technologies Used

## Backend

- FastAPI
- Uvicorn

## Machine Learning

- Scikit-Learn
- XGBoost
- Joblib
- NumPy
- Pandas

## Frontend

- HTML5
- CSS3
- JavaScript

## Visualization

- Matplotlib
- Seaborn

---

# 🏗 Project Structure

```
AI-Health-Risk-Prediction/
│
├── app.py
├── requirements.txt
├── README.md
│
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
│
├── outputs/
│   ├── figures/
│   ├── models/
│   ├── model_metadata.json
│   └── final_project_summary.json
│
├── notebooks/
│   └── AI_Health_Risk_Severity_Prediction.ipynb
│
└── screenshots/
```

---

# 🚀 Installation

Clone the repository

```bash
git clone https://github.com/yourusername/AI-Health-Risk-Prediction.git
```

Move into project directory

```bash
cd AI-Health-Risk-Prediction
```

Install dependencies

```bash
pip install -r requirements.txt
```

Run the application

```bash
python app.py
```

or

```bash
uvicorn app:app --reload
```

Open browser

```
http://127.0.0.1:8000
```

---

# 🩺 Prediction Outputs

The application predicts

- Health Score
- Health Status
- Disease Severity
- Patient Cluster
- Risk Factors

---

# 📌 Important Features Used

- HbA1c
- Fasting Glucose
- BMI
- Blood Pressure
- Waist-Hip Ratio
- Physical Activity
- Diet Score
- Sleep Hours
- Smoking Status
- Family History
- Cholesterol Profile

---

# 📷 Dashboard Preview

Add screenshots inside the `screenshots/` folder.

Example

```
screenshots/dashboard.png
screenshots/confusion_matrix.png
screenshots/feature_importance.png
```

---

# Future Improvements

- Docker Deployment
- Authentication
- Cloud Deployment
- Explainable AI (SHAP)
- Real-Time Patient Monitoring
- Electronic Health Record Integration

---

# Author

**Aman Thakur**

Machine Learning | Data Science | AI Developer
