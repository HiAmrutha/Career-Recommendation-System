from pathlib import Path

import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.svm import LinearSVC

from utils.evaluation import build_comparison_table, evaluate_model
from utils.feature_engineering import build_features
from utils.preprocessing import load_resume_dataset, preprocess_dataset


BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"
REPORT_PATH = BASE_DIR / "training_report.md"
RANDOM_STATE = 42


def build_models() -> dict:
    return {
        "Logistic Regression": LogisticRegression(
            max_iter=2000,
            class_weight="balanced",
            random_state=RANDOM_STATE,
        ),
        "Linear SVM": LinearSVC(
            class_weight="balanced",
            random_state=RANDOM_STATE,
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=300,
            class_weight="balanced",
            random_state=RANDOM_STATE,
            n_jobs=1,
        ),
    }


def save_artifacts(best_model, vectorizer, label_encoder) -> None:
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(best_model, MODELS_DIR / "career_model.pkl")
    joblib.dump(vectorizer, MODELS_DIR / "tfidf_vectorizer.pkl")
    joblib.dump(label_encoder, MODELS_DIR / "label_encoder.pkl")


def comparison_table_to_markdown(comparison_table) -> str:
    lines = [
        "| Model | Accuracy | Precision | Recall | F1 Score |",
        "| --- | ---: | ---: | ---: | ---: |",
    ]
    for _, row in comparison_table.iterrows():
        lines.append(
            "| {model} | {accuracy:.4f} | {precision:.4f} | {recall:.4f} | {f1:.4f} |".format(
                model=row["Model"],
                accuracy=row["Accuracy"],
                precision=row["Precision"],
                recall=row["Recall"],
                f1=row["F1 Score"],
            )
        )
    return "\n".join(lines)


def write_training_report(
    preprocessing_metadata: dict,
    feature_metadata: dict,
    train_size: int,
    test_size: int,
    comparison_table,
    results: dict,
    best_model_name: str,
) -> None:
    lines = [
        "# ML Training Report",
        "",
        "This report summarizes the first supervised training pipeline for the Career Recommendation System. The source dataset was read only; no dataset files were modified.",
        "",
        "## Dataset",
        "",
        f"- Original samples: {preprocessing_metadata['original_rows']}",
        f"- Duplicate rows removed: {preprocessing_metadata['duplicates_removed']}",
        f"- Samples after duplicate removal: {preprocessing_metadata['rows_after_duplicates_removed']}",
        f"- Training samples: {train_size}",
        f"- Testing samples: {test_size}",
        f"- Lemmatizer used: {preprocessing_metadata['lemmatizer']}",
        "",
        "## Feature Engineering",
        "",
        "- Text feature method: TF-IDF Vectorizer",
        f"- Max features: {feature_metadata['tfidf_max_features']}",
        "- N-gram range: (1, 2)",
        f"- TF-IDF vocabulary size: {feature_metadata['vocabulary_size']}",
        f"- Encoded categories: {len(feature_metadata['classes'])}",
        "",
        "## Model Comparison",
        "",
        comparison_table_to_markdown(comparison_table),
        "",
        "## Confusion Matrices",
        "",
    ]

    for model_name, metrics in results.items():
        lines.extend(
            [
                f"### {model_name}",
                "",
                "```text",
                str(metrics["confusion_matrix"]),
                "```",
                "",
            ]
        )

    lines.extend(
        [
            "## Best Model",
            "",
            f"Selected model: **{best_model_name}**",
            "",
            "The best model was selected automatically using weighted F1 score. Weighted F1 was used because it balances precision and recall while accounting for class imbalance across resume categories.",
            "",
            "## Saved Artifacts",
            "",
            "- `models/career_model.pkl`",
            "- `models/tfidf_vectorizer.pkl`",
            "- `models/label_encoder.pkl`",
            "",
        ]
    )

    REPORT_PATH.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    raw_df = load_resume_dataset()
    processed_df, preprocessing_metadata = preprocess_dataset(raw_df)

    x_features, y_labels, vectorizer, label_encoder, feature_metadata = build_features(
        processed_df["cleaned_resume"],
        processed_df["Category"],
    )

    category_counts = processed_df["Category"].value_counts()
    stratify_labels = y_labels if category_counts.min() >= 2 else None

    x_train, x_test, y_train, y_test = train_test_split(
        x_features,
        y_labels,
        test_size=0.2,
        random_state=RANDOM_STATE,
        stratify=stratify_labels,
    )

    models = build_models()
    results = {}
    trained_models = {}

    for model_name, model in models.items():
        print(f"Training {model_name}...")
        model.fit(x_train, y_train)
        trained_models[model_name] = model
        results[model_name] = evaluate_model(model, x_test, y_test)

    comparison_table = build_comparison_table(results)
    best_model_name = comparison_table.iloc[0]["Model"]
    best_model = trained_models[best_model_name]

    save_artifacts(best_model, vectorizer, label_encoder)
    write_training_report(
        preprocessing_metadata=preprocessing_metadata,
        feature_metadata=feature_metadata,
        train_size=x_train.shape[0],
        test_size=x_test.shape[0],
        comparison_table=comparison_table,
        results=results,
        best_model_name=best_model_name,
    )

    print("\nModel comparison:")
    print(comparison_table.to_string(index=False))
    print(f"\nBest model selected: {best_model_name}")
    print(f"Saved model artifacts to: {MODELS_DIR}")
    print(f"Training report saved to: {REPORT_PATH}")


if __name__ == "__main__":
    main()
