from utils.role_mapping import normalize_text


CERTIFICATION_RECOMMENDATIONS = {
    "machine learning engineer": [
        "TensorFlow Developer",
        "AWS Machine Learning Specialty",
        "IBM AI Engineering",
    ],
    "data scientist": [
        "Google Data Analytics",
        "IBM Data Science",
        "Microsoft Azure AI",
    ],
    "data engineer": [
        "Google Professional Data Engineer",
        "Databricks Data Engineer Associate",
        "AWS Data Analytics Specialty",
    ],
    "software engineer": [
        "AWS Cloud Practitioner",
        "Oracle Java",
        "GitHub Foundations",
    ],
    "backend developer": [
        "Oracle Java",
        "AWS Developer Associate",
        "MongoDB Developer",
    ],
    "java backend developer": [
        "Oracle Java",
        "Spring Professional",
        "AWS Developer Associate",
    ],
    "frontend developer": [
        "Meta Front-End Developer",
        "Google UX Design",
        "freeCodeCamp Responsive Web Design",
    ],
    "ux designer": [
        "Google UX Design",
        "Adobe Certified Professional",
        "Interaction Design Foundation UX",
    ],
    "ui designer": [
        "Google UX Design",
        "Adobe Certified Professional",
        "Figma UI UX Design",
    ],
}


PROJECT_RECOMMENDATIONS = {
    "machine learning engineer": [
        "Plant Disease Detection",
        "Face Recognition",
        "Sentiment Analysis",
    ],
    "data scientist": [
        "Sales Prediction",
        "Customer Segmentation",
        "Movie Recommendation",
    ],
    "data engineer": [
        "ETL Data Pipeline",
        "Real-Time Log Analytics",
        "Data Warehouse Dashboard",
    ],
    "software engineer": [
        "Online Banking",
        "Task Manager",
        "Chat Application",
    ],
    "backend developer": [
        "REST API Authentication System",
        "Inventory Management API",
        "Payment Gateway Integration",
    ],
    "java backend developer": [
        "Spring Boot Banking API",
        "Library Management System",
        "E-Commerce Order Service",
    ],
    "frontend developer": [
        "Portfolio Website",
        "Admin Dashboard",
        "E-Commerce Product Page",
    ],
    "ux designer": [
        "Mobile App Redesign",
        "User Research Case Study",
        "Design System Prototype",
    ],
    "ui designer": [
        "SaaS Dashboard UI",
        "Landing Page Design",
        "Mobile Banking UI",
    ],
}


DEFAULT_CERTIFICATIONS = [
    "LinkedIn Career Essentials",
    "GitHub Foundations",
    "Google Project Management",
]

DEFAULT_PROJECTS = [
    "Personal Portfolio",
    "Resume Parser",
    "Career Recommendation Dashboard",
]


def recommendations_for_role(role: str) -> dict:
    normalized_role = normalize_text(role)
    return {
        "certifications": CERTIFICATION_RECOMMENDATIONS.get(
            normalized_role,
            DEFAULT_CERTIFICATIONS,
        ),
        "projects": PROJECT_RECOMMENDATIONS.get(
            normalized_role,
            DEFAULT_PROJECTS,
        ),
    }
