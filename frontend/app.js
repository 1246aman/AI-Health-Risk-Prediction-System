const numericFields = new Set([
  "Age",
  "alcohol_consumption_per_week",
  "physical_activity_minutes_per_week",
  "diet_score",
  "sleep_hours_per_day",
  "screen_time_hours_per_day",
  "family_history_diabetes",
  "hypertension_history",
  "cardiovascular_history",
  "bmi",
  "waist_to_hip_ratio",
  "systolic_bp",
  "diastolic_bp",
  "heart_rate",
  "cholesterol_total",
  "hdl_cholesterol",
  "ldl_cholesterol",
  "triglycerides",
  "glucose_fasting",
  "glucose_postprandial",
  "insulin_level",
  "hba1c",
]);

const presets = {
  healthy: {
    Age: 28,
    gender: "Female",
    ethnicity: "Asian",
    education_level: "Graduate",
    income_level: "Middle",
    employment_status: "Employed",
    smoking_status: "Never",
    alcohol_consumption_per_week: 0,
    physical_activity_minutes_per_week: 260,
    diet_score: 8.6,
    sleep_hours_per_day: 8,
    screen_time_hours_per_day: 4,
    family_history_diabetes: 0,
    hypertension_history: 0,
    cardiovascular_history: 0,
    bmi: 22.4,
    waist_to_hip_ratio: 0.78,
    systolic_bp: 112,
    diastolic_bp: 72,
    heart_rate: 68,
    cholesterol_total: 162,
    hdl_cholesterol: 62,
    ldl_cholesterol: 82,
    triglycerides: 92,
    glucose_fasting: 88,
    glucose_postprandial: 118,
    insulin_level: 4.8,
    hba1c: 5.1,
  },
  risk: {
    Age: 62,
    gender: "Male",
    ethnicity: "Asian",
    education_level: "Highschool",
    income_level: "Lower-Middle",
    employment_status: "Retired",
    smoking_status: "Current",
    alcohol_consumption_per_week: 5,
    physical_activity_minutes_per_week: 45,
    diet_score: 3.8,
    sleep_hours_per_day: 5.2,
    screen_time_hours_per_day: 9,
    family_history_diabetes: 1,
    hypertension_history: 1,
    cardiovascular_history: 0,
    bmi: 32.6,
    waist_to_hip_ratio: 0.98,
    systolic_bp: 146,
    diastolic_bp: 92,
    heart_rate: 84,
    cholesterol_total: 238,
    hdl_cholesterol: 38,
    ldl_cholesterol: 158,
    triglycerides: 224,
    glucose_fasting: 148,
    glucose_postprandial: 246,
    insulin_level: 12.4,
    hba1c: 8.1,
  },
};

const figures = [
  ["Severity mix", "01_severity_distribution.png"],
  ["Health scores", "02_health_score_distribution.png"],
  ["Correlation Heatmap", "03_correlation_heatmap.png"],
  ["Glucose and HbA1c", "04_glucose_hba1c_scatter.png"],
  ["Smoking impact", "05_smoking_health_score.png"],
  ["Lifestyle score", "06_lifestyle_health_score.png"],
  ["Regression models", "07_regression_model_comparison.png"],
  ["Classification models", "08_classification_model_comparison.png"],
  ["Confusion Matrix", "09_confusion_matrix.png"],
  ["Feature Importance", "10_feature_importance.png"],
  ["Patient Clusters", "11_patient_clusters.png"],
];

const form = document.querySelector("#predictionForm");
const predictButton = document.querySelector("#predictButton");
const resultState = document.querySelector("#resultState");
const resultContent = document.querySelector("#resultContent");
const figureGallery = document.querySelector("#figureGallery");

function readPayload() {
  const data = new FormData(form);
  const payload = {};

  for (const [key, value] of data.entries()) {
    payload[key] = numericFields.has(key) ? Number(value) : value;
  }

  payload.pulse_pressure = payload.systolic_bp - payload.diastolic_bp;
  payload.cholesterol_ratio = Number((payload.cholesterol_total / Math.max(payload.hdl_cholesterol, 1)).toFixed(2));
  payload.glucose_gap = payload.glucose_postprandial - payload.glucose_fasting;

  return payload;
}

function setPreset(name) {
  const preset = presets[name];
  Object.entries(preset).forEach(([key, value]) => {
    const field = form.elements[key];
    if (field) {
      field.value = value;
    }
  });
}

function badgeClass(value) {
  return String(value).toLowerCase().replace(/\s+/g, "-");
}

function renderResult(data, payload) {
  resultState.classList.add("hidden");
  resultContent.classList.remove("hidden");

  const score = Number(data.health_score || 0);
  const scoreRing = document.querySelector(".score-ring");
  scoreRing.style.setProperty("--score", score);
  document.querySelector("#healthScore").textContent = score.toFixed(1);

  const healthStatus = document.querySelector("#healthStatus");
  healthStatus.textContent = data.health_status;
  healthStatus.className = `badge ${badgeClass(data.health_status)}`;

  const severityPrediction = document.querySelector("#severityPrediction");
  severityPrediction.textContent = `${data.severity_prediction} Severity`;
  severityPrediction.className = `badge accent ${badgeClass(data.severity_prediction)}`;

  document.querySelector("#pulsePressure").textContent = payload.pulse_pressure;
  document.querySelector("#cholesterolRatio").textContent = payload.cholesterol_ratio;
  document.querySelector("#glucoseGap").textContent = payload.glucose_gap;

  const riskFactors = document.querySelector("#riskFactors");
  riskFactors.innerHTML = "";
  const items = data.risk_factors?.length ? data.risk_factors : ["No major rule-based risk factors detected"];
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    riskFactors.appendChild(li);
  });
}

function renderFigures() {
  figureGallery.innerHTML = "";
  figures.forEach(([title, file]) => {
    const article = document.createElement("article");
    article.className = "figure-card";
    article.innerHTML = `
      <img src="/figures/${file}" alt="${title}">
      <h3>${title}</h3>
    `;
    figureGallery.appendChild(article);
  });
}

function setMetricText(selector, value, formatter = (number) => number.toLocaleString()) {
  const number = Number(value);
  if (Number.isFinite(number) && number > 0) {
    document.querySelector(selector).textContent = formatter(number);
  }
}

async function loadSummary() {
  try {
    const response = await fetch("/api/project-summary");
    if (!response.ok) return;
    const data = await response.json();
    const cls = data.final_classification_metrics || {};
    const reg = data.final_regression_metrics || {};

    setMetricText("#datasetRows", data.dataset_rows_raw);
    setMetricText("#modelRows", data.modeling_rows_used);
    setMetricText("#accuracyValue", cls.accuracy, (number) => `${(number * 100).toFixed(2)}%`);
    document.querySelector("#bestRegression").textContent = data.best_regression_before_tuning || "XGBoost";
    document.querySelector("#bestClassification").textContent = data.best_classification_before_tuning || "XGBoost";
    setMetricText("#r2Score", reg.R2, (number) => number.toFixed(3));
    setMetricText("#f1Score", cls.f1_weighted, (number) => number.toFixed(3));
  } catch (error) {
    console.warn("Project summary unavailable", error);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = readPayload();

  predictButton.disabled = true;
  predictButton.textContent = "Running...";

  try {
    const response = await fetch("/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || "Prediction failed");
    }

    const result = await response.json();
    renderResult(result, payload);
  } catch (error) {
    resultState.classList.remove("hidden");
    resultContent.classList.add("hidden");
    resultState.innerHTML = `<p>${error.message}</p>`;
  } finally {
    predictButton.disabled = false;
    predictButton.textContent = "Run Prediction";
  }
});

form.addEventListener("reset", () => {
  window.setTimeout(() => {
    resultState.classList.remove("hidden");
    resultContent.classList.add("hidden");
    resultState.innerHTML = "<p>Run a prediction to view results.</p>";
  }, 0);
});

document.querySelectorAll("[data-preset]").forEach((button) => {
  button.addEventListener("click", () => setPreset(button.dataset.preset));
});

renderFigures();
loadSummary();
