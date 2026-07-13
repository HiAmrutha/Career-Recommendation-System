from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import LabelEncoder


def build_features(cleaned_text, categories):
    vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2))
    label_encoder = LabelEncoder()

    x_features = vectorizer.fit_transform(cleaned_text)
    y_labels = label_encoder.fit_transform(categories)

    metadata = {
        "tfidf_max_features": 5000,
        "tfidf_ngram_range": (1, 2),
        "vocabulary_size": len(vectorizer.vocabulary_),
        "classes": list(label_encoder.classes_),
    }
    return x_features, y_labels, vectorizer, label_encoder, metadata
