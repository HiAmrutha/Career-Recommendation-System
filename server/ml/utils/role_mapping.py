from difflib import get_close_matches

import numpy as np
import pandas as pd


BROAD_ROLE_MAPPINGS = {
    "data science": ["Data Scientist", "Machine Learning Engineer", "Data Engineer"],
    "java developer": ["Java Backend Developer", "Backend Developer", "Software Engineer"],
    "python developer": ["Software Engineer", "Backend Developer", "Data Scientist"],
    "web designing": ["Frontend Developer", "UX Designer", "UI Designer", "Web Designer"],
    "business analyst": ["Business Analyst", "BI Analyst", "Data Analyst"],
    "database": ["Database Administrator", "Data Engineer", "Data Warehouse Architect"],
    "devops engineer": ["DevOps Engineer", "Cloud Architect", "Systems Administrator"],
    "network security engineer": ["Cybersecurity Specialist", "Security Engineer", "Network Engineer"],
    "testing": ["QA Engineer", "Software Test Engineer", "Test Automation Engineer"],
    "automation testing": ["QA Engineer", "Software Test Engineer", "Test Automation Engineer"],
    "hr": ["HR Manager", "Talent Acquisition Specialist", "HR Business Partner"],
    "sales": ["Sales Manager", "Sales Representative", "Business Development Manager"],
    "mechanical engineer": ["Mechanical Engineer", "Manufacturing Engineer", "Maintenance Engineer"],
    "civil engineer": ["Civil Engineer", "Construction Manager", "Site Engineer"],
    "electrical engineering": ["Electrical Engineer", "Electronics Engineer", "Power Systems Engineer"],
    "operations manager": ["Operations Manager", "Supply Chain Manager", "Project Manager"],
}


def normalize_text(value: str) -> str:
    return " ".join(str(value).lower().replace("-", " ").replace("&", "and").split())


def available_titles(job_roles: pd.DataFrame) -> list[str]:
    return job_roles["Job Title"].dropna().astype(str).tolist()


def closest_available_title(candidate: str, titles: list[str]) -> str | None:
    normalized_to_original = {normalize_text(title): title for title in titles}
    normalized_candidate = normalize_text(candidate)

    if normalized_candidate in normalized_to_original:
        return normalized_to_original[normalized_candidate]

    containing_matches = [
        title
        for title in titles
        if normalized_candidate in normalize_text(title)
        or normalize_text(title) in normalized_candidate
    ]
    if containing_matches:
        return containing_matches[0]

    close_matches = get_close_matches(
        normalized_candidate,
        list(normalized_to_original.keys()),
        n=1,
        cutoff=0.55,
    )
    if close_matches:
        return normalized_to_original[close_matches[0]]

    return None


def map_predicted_category_to_job_title(
    predicted_category: str,
    job_roles: pd.DataFrame,
    used_titles: set[str] | None = None,
) -> str:
    used_titles = used_titles or set()
    titles = available_titles(job_roles)
    normalized_category = normalize_text(predicted_category)

    for candidate in BROAD_ROLE_MAPPINGS.get(normalized_category, []):
        title = closest_available_title(candidate, titles)
        if title and title not in used_titles:
            return title

    title = closest_available_title(predicted_category, titles)
    if title and title not in used_titles:
        return title

    categories = job_roles["Category"].dropna().astype(str)
    category_matches = categories[
        categories.map(normalize_text).str.contains(normalized_category, regex=False)
    ]
    if not category_matches.empty:
        matched_rows = job_roles[job_roles["Category"] == category_matches.iloc[0]]
        for title in matched_rows["Job Title"].astype(str):
            if title not in used_titles:
                return title

    for title in titles:
        if title not in used_titles:
            return title

    return predicted_category


def prediction_probabilities(model, features) -> np.ndarray:
    if hasattr(model, "predict_proba"):
        return model.predict_proba(features)[0]

    if hasattr(model, "decision_function"):
        scores = np.ravel(model.decision_function(features))
        exp_scores = np.exp(scores - np.max(scores))
        return exp_scores / exp_scores.sum()

    prediction = model.predict(features)[0]
    probabilities = np.zeros(len(getattr(model, "classes_", [])))
    class_index = list(model.classes_).index(prediction)
    probabilities[class_index] = 1.0
    return probabilities


def build_top_predictions(
    model,
    features,
    label_encoder,
    job_roles: pd.DataFrame,
    top_n: int = 3,
) -> list[dict]:
    probabilities = prediction_probabilities(model, features)
    class_names = label_encoder.inverse_transform(np.arange(len(probabilities)))
    top_indexes = np.argsort(probabilities)[::-1][:top_n]

    predictions = []
    used_titles = set()
    for index in top_indexes:
        broad_category = class_names[index]
        mapped_role = map_predicted_category_to_job_title(
            broad_category,
            job_roles,
            used_titles,
        )
        used_titles.add(mapped_role)
        predictions.append(
            {
                "role": mapped_role,
                "confidence": round(float(probabilities[index] * 100), 2),
            }
        )

    return predictions


def split_required_skills(required_skills: str | float | None) -> list[str]:
    if required_skills is None or pd.isna(required_skills):
        return []

    separators_normalized = str(required_skills).replace(",", "|")
    return [skill.strip() for skill in separators_normalized.split("|") if skill.strip()]


def find_job_role_details(job_roles: pd.DataFrame, predicted_role: str) -> dict:
    titles = job_roles["Job Title"].astype(str).map(normalize_text)
    normalized_role = normalize_text(predicted_role)
    matches = job_roles[titles == normalized_role]

    if matches.empty:
        closest_title = closest_available_title(predicted_role, available_titles(job_roles))
        if closest_title:
            matches = job_roles[job_roles["Job Title"] == closest_title]

    if matches.empty:
        return {
            "required_skills": [],
            "education_requirement": None,
            "experience_required": None,
        }

    matched_row = matches.iloc[0]
    experience = matched_row.get("Experience Years")
    return {
        "required_skills": split_required_skills(matched_row.get("Required Skills")),
        "education_requirement": matched_row.get("Education Requirement"),
        "experience_required": int(experience) if not pd.isna(experience) else None,
    }


def find_missing_skills(required_skills: list[str], user_skills: list[str]) -> list[str]:
    normalized_user_skills = {normalize_text(skill) for skill in user_skills}
    return [
        skill
        for skill in required_skills
        if normalize_text(skill) not in normalized_user_skills
    ]
