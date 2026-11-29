# Open-Source License & Security Audit

This document maintains the rigorous security and legal compliance audit of all third-party software, datasets, APIs, and research materials evaluated for the **RailPulse AI — AI-Based Railway Delay Prediction and Passenger Information System**.

---

## 1. External Resources & Datasets Audit

| Resource Name | Source URL | Owner / Publisher | Declared License | License URL | Intended Use | Attribution Requirement | Restrictions | Security & Compliance Review | Decision |
|:---|:---|:---|:---|:---|:---|:---|:---|:---|:---|
| **Indian Railways Delays Dataset** | `https://huggingface.co/datasets/pjay-in/indian-railways-delays` | pjay-in | Creative Commons Attribution 4.0 International (CC BY 4.0) | `https://creativecommons.org/licenses/by/4.0/` | Training and evaluating regression & classification ML models | Give appropriate credit, provide link to license, indicate changes made | Allows commercial & non-commercial use with attribution; no DRM restriction | Public dataset hosted on Hugging Face; schema inspected; no executable binaries or malware vectors | **APPROVED** |
| **Open-Meteo Weather API** | `https://open-meteo.com/` | Open-Meteo GmbH | Creative Commons Attribution 4.0 International (CC BY 4.0) & Terms of Service | `https://open-meteo.com/en/terms` | Historical and near-real-time weather feature enrichment (temp, rain, humidity, wind) | Attribution to Open-Meteo required in public documentation and app | Permitted under non-commercial free-use conditions (< 10,000 daily calls); caching required; no scraping or overloading | TLS 1.3 encrypted HTTPS API; keyless non-commercial tier eliminates credential leakage risk; rate limiting & client-side caching implemented | **APPROVED** |
| **Indian Railway Delay Prediction System (Reference)** | `https://github.com/laluni/Indian-railway-delay-prediction-system` | laluni | No explicit permissive license verified in repo root | N/A | Academic architectural comparison and feature ideation study only | Referenced in research docs | No license granted for redistribution or verbatim code copying | **REJECTED** for code/data copy. Allowed solely as conceptual literature reference. | **REJECTED (Code Copy) / APPROVED (Literature Ref)** |
| **RSTGCN: Spatio-Temporal Graph Convolutional Network (Reference)** | `https://github.com/KoyenaChowdhury/RSTGCN` | Koyena Chowdhury | Research paper repository without explicit open-source license header | N/A | Architectural exploration of spatial train graph concepts | Cited in literature review | Verbatim copying of code, weights, or redistribution of bundled data prohibited without license | **REJECTED** for code/data copy. Graph module designed independently. | **REJECTED (Code Copy) / APPROVED (Literature Ref)** |

---

## 2. Software Libraries & Dependencies Audit

All Python packages utilized in RailPulse AI have been evaluated for license compatibility, active maintenance, and security vulnerabilities:

| Package | Version | License | Compatibility with Project | Security / Known CVE Status | Decision |
|:---|:---|:---|:---|:---|:---|
| **Python** | 3.11+ / 3.13 | Python Software Foundation (PSF) | Fully Compatible | Maintained official language runtime | **APPROVED** |
| **FastAPI** | 0.115.x | MIT | Permissive, compatible | Maintained; dependencies regularly audited | **APPROVED** |
| **SQLAlchemy** | 2.0.x | MIT | Permissive, compatible | Active; standard SQL injection protection via parameterized queries | **APPROVED** |
| **Alembic** | 1.15.x | MIT | Permissive, compatible | Standard schema migration utility | **APPROVED** |
| **psycopg** | 3.2.x | LGPL 3.0 (with runtime exception) | Permissive driver linkage | Modern binary wheels; parameterized query driver | **APPROVED** |
| **Pydantic** | 2.10.x | MIT | Permissive, compatible | Safe parsing; strict input validation | **APPROVED** |
| **Scikit-learn** | 1.6.x | BSD-3-Clause | Permissive, compatible | Stable ML library; pipeline serialization security audited | **APPROVED** |
| **XGBoost** | 2.1.x | Apache 2.0 | Permissive, compatible | High-performance gradient boosting; native serialization | **APPROVED** |
| **Pandas** | 2.2.x | BSD-3-Clause | Permissive, compatible | In-memory tabular processing | **APPROVED** |
| **NumPy** | 2.1.x | BSD-3-Clause | Permissive, compatible | Optimized numerical operations | **APPROVED** |
| **PyArrow** | 19.x | Apache 2.0 | Permissive, compatible | Efficient Parquet format reading/writing without memory leaks | **APPROVED** |
| **Joblib** | 1.4.x | BSD-3-Clause | Permissive, compatible | Model serialization restricted to self-trained artifacts | **APPROVED** |
| **Requests / HTTPX** | 2.x / 0.28.x | Apache 2.0 / BSD-3-Clause | Permissive, compatible | TLS verification enforced by default; connection pooling | **APPROVED** |
| **Pytest** | 8.3.x | MIT | Permissive, test only | Industry-standard testing framework | **APPROVED** |
| **NetworkX** | 3.4.x | BSD-3-Clause | Permissive, compatible | Network graph topology algorithms | **APPROVED** |

---

## 3. Strict Prohibited Sources & Practices Checklist

- [x] **No Unverified Pretrained Models**: Zero third-party `.joblib`, `.pkl`, or `.bin` files downloaded from unverified hosts. All models are trained locally or via verified Colab workflows.
- [x] **No Web Scraping of Railway Portals**: NTES, IRCTC, and CRIS portals are never scraped. No CAPTCHA bypass or bot headers used.
- [x] **No Hardcoded Secrets or Leaked Keys**: All secrets and credentials read from `.env` or system environment variables.
- [x] **No Target Leakage**: Preprocessing pipelines calculate rolling and historical stats strictly prior to prediction timestamps.
