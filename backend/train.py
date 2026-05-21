"""
train.py — Run this once to generate models.pkl
Usage: python train.py
"""
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score
import pickle, json

CSV = "SP_500_ESG_Risk_Ratings.csv"
print(f"Loading {CSV} …")
df = pd.read_csv(CSV)
df = df.dropna(subset=["ESG Risk Level"])

num_features = [
    "Total ESG Risk score", "Environment Risk Score",
    "Governance Risk Score", "Social Risk Score", "Controversy Score",
]
cat_features = ["Sector", "Industry", "Controversy Level"]

for col in num_features:
    df[col] = pd.to_numeric(df[col], errors="coerce").fillna(df[col].median())
for col in cat_features:
    df[col] = df[col].fillna("Unknown")

encoders = {}
for col in cat_features:
    le = LabelEncoder()
    df[col + "_enc"] = le.fit_transform(df[col].astype(str))
    encoders[col] = le

le_target = LabelEncoder()
y = le_target.fit_transform(df["ESG Risk Level"])
encoders["ESG Risk Level"] = le_target

feature_cols = num_features + [c + "_enc" for c in cat_features]
X = df[feature_cols].values
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print("Training Random Forest …")
rf = RandomForestClassifier(n_estimators=200, random_state=42, class_weight="balanced")
rf.fit(X_train, y_train)
rf_acc = accuracy_score(y_test, rf.predict(X_test))
rf_report = classification_report(y_test, rf.predict(X_test), target_names=le_target.classes_, output_dict=True, zero_division=0)

print("Training Gradient Boosting …")
gb = GradientBoostingClassifier(n_estimators=200, random_state=42)
gb.fit(X_train, y_train)
gb_acc = accuracy_score(y_test, gb.predict(X_test))
gb_report = classification_report(y_test, gb.predict(X_test), target_names=le_target.classes_, output_dict=True, zero_division=0)

print(f"Random Forest  Accuracy: {rf_acc:.4f}")
print(f"Gradient Boost Accuracy: {gb_acc:.4f}")

meta = {
    "feature_cols":  feature_cols,
    "num_features":  num_features,
    "cat_features":  cat_features,
    "companies":     df[["Name", "Symbol", "Sector", "Industry", "Controversy Level"] + num_features + ["ESG Risk Level"]].to_dict("records"),
    "rf_accuracy":   round(rf_acc, 4),
    "gb_accuracy":   round(gb_acc, 4),
    "rf_report":     rf_report,
    "gb_report":     gb_report,
    "classes":       le_target.classes_.tolist(),
}

with open("models.pkl", "wb") as f:
    pickle.dump({"rf": rf, "gb": gb, "encoders": encoders, "meta": meta}, f)

print("✅ models.pkl saved!")