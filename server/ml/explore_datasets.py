import sys
from pathlib import Path

import pandas as pd


if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


BASE_DIR = Path(__file__).resolve().parent
SERVER_DIR = BASE_DIR.parent
REPORT_PATH = BASE_DIR / "dataset_report.md"

DATASET_FILES = [
    "UpdatedResumeDataSet.csv",
    "job_roles.csv",
    "Resume dataset.csv",
]

IMPORTANT_COLUMN_HINTS = (
    "category",
    "job role",
    "job_role",
    "role",
    "skills",
    "skill",
    "career",
    "position",
    "title",
)


def find_dataset_dir() -> Path:
    for folder_name in ("datasets", "Datasets"):
        candidate = SERVER_DIR / folder_name
        if candidate.exists():
            return candidate
    raise FileNotFoundError("Could not find server/datasets or server/Datasets.")


def important_categorical_columns(df: pd.DataFrame) -> list[str]:
    columns = []
    for column in df.columns:
        normalized = column.strip().lower()
        if any(hint in normalized for hint in IMPORTANT_COLUMN_HINTS):
            columns.append(column)
            continue

        if df[column].dtype == "object" and df[column].nunique(dropna=True) <= 50:
            columns.append(column)

    return list(dict.fromkeys(columns))


def format_markdown_table(series: pd.Series) -> str:
    rows = ["| Column | Missing Values |", "| --- | ---: |"]
    for column, value in series.items():
        rows.append(f"| {column} | {int(value)} |")
    return "\n".join(rows)


def dataset_purpose(file_name: str, columns: list[str]) -> str:
    if file_name == "UpdatedResumeDataSet.csv":
        return "Resume text classification dataset for mapping resume content to broad career categories."
    if file_name == "job_roles.csv":
        return "Job-role reference dataset for mapping job titles and categories to required skills, education, experience, and salary ranges."
    if file_name == "Resume dataset.csv":
        return "Large resume text dataset with broad categories and raw job titles; useful for later enrichment but noisier for a first model."

    lowered = {column.lower() for column in columns}
    if "category" in lowered and any("resume" in column for column in lowered):
        return "Resume text classification dataset for mapping resume content to broad career categories."
    if any("job" in column and "role" in column for column in lowered):
        return "Job-role knowledge dataset for mapping roles to skills, education, experience, or recommendations."
    if "resume_str" in lowered or "resume_html" in lowered:
        return "Large raw resume dataset useful for resume text analysis, but less direct for the first recommendation version."
    return "Supporting dataset that needs column-level review before model design."


def print_dataset_eda(file_name: str, df: pd.DataFrame) -> dict:
    rows, columns = df.shape
    missing = df.isna().sum()
    duplicates = int(df.duplicated().sum())
    important_columns = important_categorical_columns(df)

    print("\n" + "=" * 100)
    print(f"Dataset: {file_name}")
    print("=" * 100)
    print(f"Rows: {rows}")
    print(f"Columns: {columns}")
    print("\nColumn names:")
    print(list(df.columns))
    print("\nFirst 5 rows:")
    print(df.head())
    print("\nData types:")
    print(df.dtypes)
    print("\nMissing values:")
    print(missing)
    print(f"\nDuplicate rows: {duplicates}")

    print("\nImportant categorical columns and unique values:")
    unique_samples = {}
    if important_columns:
        for column in important_columns:
            unique_values = df[column].dropna().unique()
            unique_samples[column] = {
                "count": len(unique_values),
                "sample": [str(value) for value in unique_values[:20]],
            }
            print(f"\n{column} ({len(unique_values)} unique values)")
            print(unique_values[:50])
            if len(unique_values) > 50:
                print("... output limited to first 50 values")
    else:
        print("No obvious important categorical columns found.")

    print("\nSummary using describe():")
    print(df.describe(include="all"))

    return {
        "file_name": file_name,
        "rows": rows,
        "columns": columns,
        "column_names": list(df.columns),
        "dtypes": df.dtypes.astype(str).to_dict(),
        "missing": missing,
        "duplicates": duplicates,
        "important_columns": important_columns,
        "unique_samples": unique_samples,
        "purpose": dataset_purpose(file_name, list(df.columns)),
        "describe": df.describe(include="all").transpose(),
    }


def write_report(results: list[dict]) -> None:
    by_name = {result["file_name"]: result for result in results}
    report_lines = [
        "# Dataset EDA Report",
        "",
        "This report summarizes exploratory data analysis for the Career Recommendation System datasets. No data cleaning, model training, or dataset modification was performed.",
        "",
        "## Dataset Comparison",
        "",
        "- Best suited for job role prediction: `UpdatedResumeDataSet.csv`, because it pairs resume text with a labeled `Category` target that can be used for supervised classification.",
        "- Best suited for skill recommendation: `job_roles.csv`, because it is role-focused and can support mapping a predicted or selected role to related skills and guidance.",
        "- Can be ignored for the first version: `Resume dataset.csv`, because it is much larger and appears more useful for later raw resume parsing or enrichment than for a simple first supervised recommendation model.",
        "",
    ]

    for result in results:
        report_lines.extend(
            [
                f"## {result['file_name']}",
                "",
                f"Purpose: {result['purpose']}",
                "",
                f"Shape: {result['rows']} rows and {result['columns']} columns.",
                "",
                "Important columns:",
            ]
        )

        if result["important_columns"]:
            report_lines.extend([f"- `{column}`" for column in result["important_columns"]])
        else:
            report_lines.append("- No obvious categorical target or role/skill column was detected automatically.")

        report_lines.extend(
            [
                "",
                "All columns:",
                "",
                ", ".join(f"`{column}`" for column in result["column_names"]),
                "",
                "Data types:",
                "",
            ]
        )
        report_lines.extend([f"- `{column}`: `{dtype}`" for column, dtype in result["dtypes"].items()])

        report_lines.extend(
            [
                "",
                "Categorical overview:",
            ]
        )

        if result["unique_samples"]:
            for column, details in result["unique_samples"].items():
                sample_values = ", ".join(f"`{value}`" for value in details["sample"])
                report_lines.append(f"- `{column}` has {details['count']} unique values. Sample: {sample_values}")
        else:
            report_lines.append("- No categorical overview was generated.")

        report_lines.extend(
            [
                "",
                "Missing values:",
                "",
                format_markdown_table(result["missing"]),
                "",
                f"Duplicate rows: {result['duplicates']}",
                "",
                "Problems in the data:",
            ]
        )

        if result["missing"].sum() > 0:
            report_lines.append("- Some columns contain missing values and will need handling before training or inference.")
        else:
            report_lines.append("- No missing values were detected by pandas.")

        if result["duplicates"] > 0:
            report_lines.append("- Duplicate rows are present and should be reviewed before model training.")
        else:
            report_lines.append("- No duplicate rows were detected.")

        if result["file_name"] == "Resume dataset.csv":
            report_lines.append("- This file is large, so it may slow down experimentation and should be sampled or processed carefully later.")

        report_lines.extend(
            [
                "",
                "Cleaning steps required later:",
                "- Standardize column names.",
                "- Remove or review duplicates where appropriate.",
                "- Handle missing values based on column meaning.",
                "- Normalize resume and skill text by lowercasing, removing noisy symbols, and applying NLP preprocessing.",
                "- Validate target labels or job role names for inconsistent spelling.",
                "",
                "Planned use in the Career Recommendation System:",
            ]
        )

        if result["file_name"] == "UpdatedResumeDataSet.csv":
            report_lines.append("- Use as the first supervised dataset for predicting a broad career category or job-role family from resume text.")
        elif result["file_name"] == "job_roles.csv":
            report_lines.append("- Use as a role-to-skills/reference dataset for recommending skills after a role or category is predicted.")
        else:
            report_lines.append("- Keep aside for a later version that needs richer resume parsing, large-scale text analysis, or additional training data.")

        report_lines.append("")

    report_lines.extend(
        [
            "## First-Version Recommendation",
            "",
            "For the first ML version, start with `UpdatedResumeDataSet.csv` for role/category prediction and use `job_roles.csv` for skill recommendations. Keep `Resume dataset.csv` out of the initial training loop until the simpler pipeline is working and evaluated.",
            "",
        ]
    )

    REPORT_PATH.write_text("\n".join(report_lines), encoding="utf-8")


def main() -> None:
    dataset_dir = find_dataset_dir()
    results = []

    print(f"Reading datasets from: {dataset_dir}")
    for file_name in DATASET_FILES:
        file_path = dataset_dir / file_name
        if not file_path.exists():
            raise FileNotFoundError(f"Missing dataset: {file_path}")

        df = pd.read_csv(file_path, low_memory=False)
        results.append(print_dataset_eda(file_name, df))

    write_report(results)
    print("\n" + "=" * 100)
    print(f"EDA report saved to: {REPORT_PATH}")


if __name__ == "__main__":
    main()
