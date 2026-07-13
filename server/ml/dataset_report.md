# Dataset EDA Report

This report summarizes exploratory data analysis for the Career Recommendation System datasets. No data cleaning, model training, or dataset modification was performed.

## Dataset Comparison

- Best suited for job role prediction: `UpdatedResumeDataSet.csv`, because it pairs resume text with a labeled `Category` target that can be used for supervised classification.
- Best suited for skill recommendation: `job_roles.csv`, because it is role-focused and can support mapping a predicted or selected role to related skills and guidance.
- Can be ignored for the first version: `Resume dataset.csv`, because it is much larger and appears more useful for later raw resume parsing or enrichment than for a simple first supervised recommendation model.

## UpdatedResumeDataSet.csv

Purpose: Resume text classification dataset for mapping resume content to broad career categories.

Shape: 962 rows and 2 columns.

Important columns:
- `Category`

All columns:

`Category`, `Resume`

Data types:

- `Category`: `object`
- `Resume`: `object`

Categorical overview:
- `Category` has 25 unique values. Sample: `Data Science`, `HR`, `Advocate`, `Arts`, `Web Designing`, `Mechanical Engineer`, `Sales`, `Health and fitness`, `Civil Engineer`, `Java Developer`, `Business Analyst`, `SAP Developer`, `Automation Testing`, `Electrical Engineering`, `Operations Manager`, `Python Developer`, `DevOps Engineer`, `Network Security Engineer`, `PMO`, `Database`

Missing values:

| Column | Missing Values |
| --- | ---: |
| Category | 0 |
| Resume | 0 |

Duplicate rows: 796

Problems in the data:
- No missing values were detected by pandas.
- Duplicate rows are present and should be reviewed before model training.

Cleaning steps required later:
- Standardize column names.
- Remove or review duplicates where appropriate.
- Handle missing values based on column meaning.
- Normalize resume and skill text by lowercasing, removing noisy symbols, and applying NLP preprocessing.
- Validate target labels or job role names for inconsistent spelling.

Planned use in the Career Recommendation System:
- Use as the first supervised dataset for predicting a broad career category or job-role family from resume text.

## job_roles.csv

Purpose: Job-role reference dataset for mapping job titles and categories to required skills, education, experience, and salary ranges.

Shape: 324 rows and 6 columns.

Important columns:
- `Job Title`
- `Category`
- `Required Skills`

All columns:

`Job Title`, `Category`, `Education Requirement`, `Experience Years`, `Required Skills`, `Salary Range`

Data types:

- `Job Title`: `object`
- `Category`: `object`
- `Education Requirement`: `object`
- `Experience Years`: `int64`
- `Required Skills`: `object`
- `Salary Range`: `object`

Categorical overview:
- `Job Title` has 324 unique values. Sample: `Software Engineer`, `Full Stack Developer`, `Frontend Developer`, `Backend Developer`, `DevOps Engineer`, `Cloud Architect`, `Data Scientist`, `Machine Learning Engineer`, `Data Engineer`, `Database Administrator`, `Systems Administrator`, `Network Engineer`, `Cybersecurity Specialist`, `Security Engineer`, `Mobile Developer Android`, `Mobile Developer iOS`, `Game Developer`, `QA Engineer`, `Software Architect`, `Technical Lead`
- `Category` has 42 unique values. Sample: `Technology`, `Data & Analytics`, `Finance & Accounting`, `Human Resources`, `Marketing & Sales`, `Operations & Supply Chain`, `Engineering & Manufacturing`, `Construction & Real Estate`, `Education & Training`, `Healthcare`, `Creative & Design`, `Entertainment & Media`, `Private Sector Management`, `Legal Services`, `Consulting`, `Sales & Customer Service`, `Research & Development`, `Administration`, `Government & Public Service`, `Energy & Utilities`
- `Required Skills` has 324 unique values. Sample: `Python|Java|C++|Git|Software Design|Problem Solving`, `JavaScript|React|Node.js|HTML/CSS|Database|Git`, `JavaScript|React|Vue.js|CSS|HTML|UI/UX Design`, `Python|Java|Node.js|Database Design|API Development|SQL`, `Docker|Kubernetes|AWS|Linux|CI/CD|Scripting`, `AWS|Azure|GCP|System Design|Networking|Security`, `Python|Machine Learning|Statistics|TensorFlow|SQL|Data Analysis`, `Python|TensorFlow|PyTorch|Deep Learning|Statistics|Research`, `Python|Spark|Hadoop|SQL|Data Warehousing|ETL`, `SQL|MongoDB|Database Optimization|Linux|Backup Recovery|Security`, `Windows Server|Linux|Networking|Security|Active Directory|Troubleshooting`, `Cisco|Networking|TCP/IP|Security|Routing|Configuration`, `Penetration Testing|Security Protocols|Networking|Risk Analysis|Encryption|Firewalls`, `Security Architecture|Encryption|Networking|Linux|Risk Management|Compliance`, `Java|Kotlin|Android SDK|XML|REST API|Mobile Design`, `Swift|Objective-C|iOS SDK|Xcode|REST API|Mobile Design`, `Unity|Unreal Engine|C#|C++|Game Physics|Graphics Programming`, `Test Automation|Selenium|Manual Testing|Bug Tracking|SQL|API Testing`, `System Design|Architecture Patterns|Microservices|Scalability|Leadership|Multiple Languages`, `Leadership|Code Review|Mentoring|Architecture|Problem Solving|Communication`

Missing values:

| Column | Missing Values |
| --- | ---: |
| Job Title | 0 |
| Category | 0 |
| Education Requirement | 0 |
| Experience Years | 0 |
| Required Skills | 0 |
| Salary Range | 0 |

Duplicate rows: 0

Problems in the data:
- No missing values were detected by pandas.
- No duplicate rows were detected.

Cleaning steps required later:
- Standardize column names.
- Remove or review duplicates where appropriate.
- Handle missing values based on column meaning.
- Normalize resume and skill text by lowercasing, removing noisy symbols, and applying NLP preprocessing.
- Validate target labels or job role names for inconsistent spelling.

Planned use in the Career Recommendation System:
- Use as a role-to-skills/reference dataset for recommending skills after a role or category is predicted.

## Resume dataset.csv

Purpose: Large resume text dataset with broad categories and raw job titles; useful for later enrichment but noisier for a first model.

Shape: 9000 rows and 3 columns.

Important columns:
- `category`
- `job_title`

All columns:

`category`, `job_title`, `Text`

Data types:

- `category`: `object`
- `job_title`: `object`
- `Text`: `object`

Categorical overview:
- `category` has 9 unique values. Sample: `Java Developers/Architects Resumes`, `Web Developer Resumes`, `SQL Developers Resumes`, `Business Analyst (BA) Resumes`, `Network and Systems Administrators Resumes`, `Datawarehousing, ETL, Informatica Resumes`, `Business Intelligence, Business Object Resumes`, `Project Manager Resumes`, `Recruiter Resumes`
- `job_title` has 3691 unique values. Sample: `Java Developer`, `Sr. Java/J2EE Developer`, `Sr. iOS Developer`, `Core Java Developer`, `Android Developer`, `Sr. Java Developer`, `Java/ J2EE Sr. Developer`, `Java Programmer`, `Java/J2EE Developer`, `IOS Developer`, `J2EE Developer`, `Big Data/Hadoop Developer`, `Java/J2ee Tech Lead & Architect`, `JAVA/J2EE Developer`, `Mac and IOS Developer`, `Java/ J2EE Developer`, `Senior Hadoop Big Data Developer`, `Java developer`, `Mobile developer`, `Sr. JAVA Full stack Developer`

Missing values:

| Column | Missing Values |
| --- | ---: |
| category | 0 |
| job_title | 0 |
| Text | 0 |

Duplicate rows: 2156

Problems in the data:
- No missing values were detected by pandas.
- Duplicate rows are present and should be reviewed before model training.
- This file is large, so it may slow down experimentation and should be sampled or processed carefully later.

Cleaning steps required later:
- Standardize column names.
- Remove or review duplicates where appropriate.
- Handle missing values based on column meaning.
- Normalize resume and skill text by lowercasing, removing noisy symbols, and applying NLP preprocessing.
- Validate target labels or job role names for inconsistent spelling.

Planned use in the Career Recommendation System:
- Keep aside for a later version that needs richer resume parsing, large-scale text analysis, or additional training data.

## First-Version Recommendation

For the first ML version, start with `UpdatedResumeDataSet.csv` for role/category prediction and use `job_roles.csv` for skill recommendations. Keep `Resume dataset.csv` out of the initial training loop until the simpler pipeline is working and evaluated.
