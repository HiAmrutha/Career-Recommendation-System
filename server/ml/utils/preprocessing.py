import re
import string
from pathlib import Path

import pandas as pd


try:
    from nltk.corpus import stopwords
    from nltk.stem import WordNetLemmatizer
    from nltk.tokenize import wordpunct_tokenize
except ImportError as exc:
    raise ImportError(
        "NLTK is required for preprocessing. Install dependencies from server/ml/requirements.txt."
    ) from exc


def resolve_dataset_path(file_name: str = "UpdatedResumeDataSet.csv") -> Path:
    server_dir = Path(__file__).resolve().parents[2]
    for folder_name in ("datasets", "Datasets"):
        dataset_path = server_dir / folder_name / file_name
        if dataset_path.exists():
            return dataset_path

    raise FileNotFoundError(
        f"Could not find {file_name} inside server/datasets or server/Datasets."
    )


def load_resume_dataset(file_name: str = "UpdatedResumeDataSet.csv") -> pd.DataFrame:
    dataset_path = resolve_dataset_path(file_name)
    return pd.read_csv(dataset_path)


def remove_duplicates(df: pd.DataFrame) -> tuple[pd.DataFrame, int]:
    duplicate_count = int(df.duplicated().sum())
    deduplicated_df = df.drop_duplicates().reset_index(drop=True)
    return deduplicated_df, duplicate_count


def _load_stopwords() -> set[str]:
    try:
        return set(stopwords.words("english"))
    except LookupError:
        import nltk

        nltk.download("stopwords", quiet=True)
        return set(stopwords.words("english"))


class SafeWordNetLemmatizer:
    def __init__(self) -> None:
        self._lemmatizer = WordNetLemmatizer()
        self.using_wordnet = True
        try:
            self._lemmatizer.lemmatize("tests")
        except LookupError:
            import nltk

            nltk.download("wordnet", quiet=True)
            nltk.download("omw-1.4", quiet=True)
            try:
                self._lemmatizer.lemmatize("tests")
            except LookupError:
                self.using_wordnet = False

    def lemmatize(self, token: str) -> str:
        if self.using_wordnet:
            return self._lemmatizer.lemmatize(token)

        # Offline fallback used only when the WordNet corpus is unavailable.
        for suffix in ("ing", "ed", "es", "s"):
            if token.endswith(suffix) and len(token) > len(suffix) + 2:
                return token[: -len(suffix)]
        return token


def clean_resume_text(text: str) -> str:
    text = str(text).lower()
    text = re.sub(r"https?://\S+|www\.\S+", " ", text)
    text = re.sub(r"<.*?>", " ", text)
    text = text.translate(str.maketrans("", "", string.punctuation))
    text = re.sub(r"\d+", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def tokenize_remove_stopwords_and_lemmatize(
    text: str,
    stop_words: set[str],
    lemmatizer: SafeWordNetLemmatizer,
) -> str:
    tokens = wordpunct_tokenize(text)
    cleaned_tokens = [
        lemmatizer.lemmatize(token)
        for token in tokens
        if token.isalpha() and token not in stop_words
    ]
    return " ".join(cleaned_tokens)


def preprocess_resume_text(
    text: str,
    stop_words: set[str] | None = None,
    lemmatizer: SafeWordNetLemmatizer | None = None,
) -> str:
    stop_words = stop_words or _load_stopwords()
    lemmatizer = lemmatizer or SafeWordNetLemmatizer()
    cleaned_text = clean_resume_text(text)
    return tokenize_remove_stopwords_and_lemmatize(cleaned_text, stop_words, lemmatizer)


def preprocess_dataset(df: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    required_columns = {"Category", "Resume"}
    missing_columns = required_columns.difference(df.columns)
    if missing_columns:
        raise ValueError(f"Missing required columns: {sorted(missing_columns)}")

    original_rows = len(df)
    df, duplicate_count = remove_duplicates(df)
    stop_words = _load_stopwords()
    lemmatizer = SafeWordNetLemmatizer()

    df["cleaned_resume"] = df["Resume"].fillna("").map(
        lambda text: preprocess_resume_text(text, stop_words, lemmatizer)
    )

    metadata = {
        "original_rows": original_rows,
        "rows_after_duplicates_removed": len(df),
        "duplicates_removed": duplicate_count,
        "lemmatizer": "wordnet" if lemmatizer.using_wordnet else "offline_suffix_fallback",
    }
    return df, metadata
