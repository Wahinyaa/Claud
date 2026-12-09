
import json
import re
from pathlib import Path

from django.conf import settings


DATASET_PATH = (
    Path(settings.BASE_DIR).parent
    / "mobile-app"
    / "data"
    / "skillGapDataset.json"
)

EVIDENCE_SECTIONS = {
    "skills": "Skills",
    "profile": "Professional Profile",
    "education": "Education",
    "experience": "Experience",
    "projects": "Projects",
    "certifications": "Certifications",
    "leadership": "Leadership and Volunteering",
    "achievements": "Achievements",
}


def normalise_text(value):
    """Normalise text for consistent competency matching."""
    value = str(value or "").lower()
    value = value.replace("&", " and ")
    value = re.sub(r"[^a-z0-9+#.\s/-]", " ", value)
    return re.sub(r"\s+", " ", value).strip()


def load_skill_gap_dataset():
    """Load the existing mobile-app career skills dataset."""
    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Skill-gap dataset was not found at: {DATASET_PATH}"
        )

    with DATASET_PATH.open("r", encoding="utf-8-sig") as dataset_file:
        data = json.load(dataset_file)

    if not isinstance(data, list):
        raise ValueError("The skill-gap dataset must contain a JSON list.")

    return data


def get_structured_cv_data(cv_record):
    """Read structured CV information stored during CV upload."""
    extracted_data = cv_record.extracted_data or {}

    return extracted_data.get("structured_data", extracted_data)


def get_cv_evidence_sources(cv_record):
    """
    Build searchable CV evidence sources.

    Each source retains its CV section so that a matched competency
    can be traced back to where it appeared.
    """
    structured_data = get_structured_cv_data(cv_record)
    sources = []

    for key, label in EVIDENCE_SECTIONS.items():
        content = structured_data.get(key)

        if isinstance(content, list):
            content = "\n".join(str(item) for item in content)
        elif isinstance(content, dict):
            content = "\n".join(
                f"{field}: {value}"
                for field, value in content.items()
                if value
            )

        if isinstance(content, str) and content.strip():
            sources.append({
                "section": label,
                "text": content.strip(),
            })

    # Include the full extracted CV text to catch evidence that
    # may not have been assigned to a recognised section.
    if cv_record.extracted_text:
        sources.append({
            "section": "Full CV",
            "text": cv_record.extracted_text.strip(),
        })

    return sources


def find_skill_evidence(skill, sources):
    """
    Find literal textual evidence for a skill in the CV.

    This is keyword-based matching, not proof of proficiency.
    """
    normalised_skill = normalise_text(skill)

    if not normalised_skill:
        return []

    escaped_skill = re.escape(normalised_skill)
    pattern = re.compile(
        rf"(?<![a-z0-9]){escaped_skill}(?![a-z0-9])"
    )

    matches = []
    seen = set()

    for source in sources:
        normalised_content = normalise_text(source["text"])

        if not pattern.search(normalised_content):
            continue

        # Keep a short original-text excerpt for traceability.
        original_text = source["text"]
        excerpt = original_text[:350].strip()

        identity = (source["section"], normalised_content[:150])

        if identity in seen:
            continue

        seen.add(identity)

        matches.append({
            "section": source["section"],
            "excerpt": excerpt,
        })

    return matches


def get_career_records(dataset, desired_career):
    """Return dataset records for the selected career."""
    target = normalise_text(desired_career)

    return [
        record
        for record in dataset
        if normalise_text(record.get("Desired_Career")) == target
    ]


def assess_cv_skills(cv_record, desired_career):
    """
    Compare a completed CV against the selected career's dataset skills.

    The result distinguishes skills evidenced in the CV from skills
    that were not found. Absence of evidence is not treated as proof
    that the applicant lacks a skill.
    """
    if not desired_career or not desired_career.strip():
        raise ValueError("Please provide a desired career.")

    dataset = load_skill_gap_dataset()
    career_records = get_career_records(dataset, desired_career)

    if not career_records:
        available_careers = sorted({
            record.get("Desired_Career", "").strip()
            for record in dataset
            if record.get("Desired_Career")
        })

        return {
            "success": False,
            "message": "No dataset records were found for this career.",
            "desired_career": desired_career,
            "available_careers": available_careers,
        }

    sources = get_cv_evidence_sources(cv_record)

    # Collect unique skills from both dataset skill fields.
    candidate_skills = {}

    for record in career_records:
        for field in ("Current_Skill", "Missing_Skill"):
            skill = str(record.get(field) or "").strip()

            if skill:
                key = normalise_text(skill)
                candidate_skills.setdefault(key, skill)

    demonstrated_skills = []
    not_evidenced_skills = []
    evidence_by_skill = {}

    for key, skill in candidate_skills.items():
        evidence = find_skill_evidence(skill, sources)

        if evidence:
            demonstrated_skills.append(skill)
            evidence_by_skill[skill] = evidence
        else:
            not_evidenced_skills.append(skill)

    demonstrated_keys = {
        normalise_text(skill)
        for skill in demonstrated_skills
    }

    not_evidenced_keys = {
        normalise_text(skill)
        for skill in not_evidenced_skills
    }

    # Recommend development areas only where the dataset connects
    # an evidenced current skill to a skill not evidenced in the CV.
    recommendations = []
    recommendation_keys = set()

    for record in career_records:
        current_skill = str(record.get("Current_Skill") or "").strip()
        missing_skill = str(record.get("Missing_Skill") or "").strip()
        certification = str(
            record.get("Recommended_Certification") or ""
        ).strip()

        current_key = normalise_text(current_skill)
        missing_key = normalise_text(missing_skill)

        if (
            current_key in demonstrated_keys
            and missing_key in not_evidenced_keys
        ):
            recommendation_key = (missing_key, normalise_text(certification))

            if recommendation_key in recommendation_keys:
                continue

            recommendation_keys.add(recommendation_key)

            recommendations.append({
                "skill_to_develop": missing_skill,
                "related_demonstrated_skill": current_skill,
                "recommended_certification": certification or None,
            })

    return {
        "success": True,
        "assessment_type": "cv_based_competency_comparison",
        "matching_method": "keyword_based_evidence_matching",
        "desired_career": career_records[0].get(
            "Desired_Career", desired_career
        ),
        "cv_id": str(cv_record.id),
        "summary": {
            "career_skills_identified": len(candidate_skills),
            "demonstrated_skills": len(demonstrated_skills),
            "skills_not_evidenced": len(not_evidenced_skills),
            "development_recommendations": len(recommendations),
        },
        "demonstrated_skills": demonstrated_skills,
        "not_evidenced_skills": not_evidenced_skills,
        "evidence_by_skill": evidence_by_skill,
        "development_recommendations": recommendations,
        "interpretation_note": (
            "A skill listed as not evidenced was not found in the CV text. "
            "This does not establish that the applicant lacks that skill. "
            "Keyword matching does not independently verify proficiency."
        ),
    }
