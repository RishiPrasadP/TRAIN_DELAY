# Model Evaluation & Benchmark Comparison Report

This report documents the rigorous evaluation of all 4 original machine learning models on the chronological holdout test set (1,141 test events).

---

## 1. Regression Benchmark Comparison

Target: Continuous arrival delay in minutes (`delay_minutes`).

| Model | Algorithm | MAE (min) | RMSE (min) | R² Score | Selection Verdict |
|:---|:---|:---:|:---:|:---:|:---|
| **Model 1** | Random Forest Regressor | 1.47 min | 2.04 min | 0.940 | Strong baseline |
| **Model 2** | **XGBoost Regressor** | **1.48 min** | **2.07 min** | **0.939** | **SELECTED BEST** (Lower inference memory, faster serving) |

---

## 2. Classification Benchmark Comparison

Target: Binary delay status (`is_delayed`: 0 if $\le 15$ min, 1 if $> 15$ min).

| Model | Algorithm | Accuracy | Precision | Recall (Delayed) | F1-Score | ROC-AUC | Selection Verdict |
|:---|:---|:---:|:---:|:---:|:---:|:---:|:---|
| **Model 3** | Random Forest Classifier | 93.0% | 0.882 | 0.781 | 0.828 | 0.969 | Solid baseline |
| **Model 4** | **XGBoost Classifier** | **93.4%** | **0.865** | **0.826** | **0.845** | **0.981** | **SELECTED BEST** (Highest Delayed Recall & AUC) |

*Selection Rationale*: XGBoost was selected for production because it achieves **82.6% recall on delayed trains** (minimizing false negatives for passengers) with an outstanding **0.981 ROC-AUC**.

---

## 3. Evaluation Visualizations

The training pipeline generates 5 verified evaluation charts saved in `docs/charts/`:

1. **Confusion Matrix (`docs/charts/confusion_matrix.png`)**: Shows low false negative count for delayed trains.
2. **Actual vs Predicted Delay (`docs/charts/actual_vs_predicted.png`)**: Illustrates tight adherence to the 1:1 ideal line.
3. **Feature Importance (`docs/charts/feature_importance.png`)**: Highlights prior station delay, signal hold, and distance from origin as the top predictive signals.
4. **Model Comparison (`docs/charts/model_comparison.png`)**: Visual bar comparison across MAE, RMSE, and R².
5. **Residual Error Distribution (`docs/charts/error_distribution.png`)**: Demonstrates symmetric, zero-centered error distribution with tight standard deviation.
