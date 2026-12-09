
def evaluate_cv(extracted_result, applicant_type, target_career=None):
    """
    Evaluate a CV for a university student or graduate.

    Returns a transparent, rule-based score out of 100.
    """

    applicant_type = applicant_type.lower().strip()

    if applicant_type not in ["university_student", "graduate"]:
        raise ValueError(
            "Applicant type must be university_student or graduate."
        )

    data = extracted_result.get("structured_data", {})

    # --------------------------------------------------
    # 1. Define stage-specific CV expectations
    # --------------------------------------------------

    if applicant_type == "university_student":
        required_sections = [
            "personal_details",
            "education",
            "skills",
        ]

        recommended_sections = [
            "profile",
            "projects",
            "experience",
            "leadership",
            "certifications",
            "achievements",
        ]

    else:
        required_sections = [
            "personal_details",
            "education",
            "skills",
            "profile",
        ]

        recommended_sections = [
            "experience",
            "projects",
            "certifications",
            "achievements",
            "leadership",
        ]

    # --------------------------------------------------
    # 2. CV completeness: 25 points
    # --------------------------------------------------

    def has_content(section):
        value = data.get(section)

        if isinstance(value, dict):
            return bool(
                value.get("name")
                and (value.get("email") or value.get("phone"))
            )

        if isinstance(value, list):
            return len(value) > 0

        return bool(str(value or "").strip())

    required_score = sum(
        1 for section in required_sections
        if has_content(section)
    )

    recommended_score = sum(
        1 for section in recommended_sections
        if has_content(section)
    )

    completeness = (
        (required_score / len(required_sections)) * 15
        + (recommended_score / len(recommended_sections)) * 10
    )

    # --------------------------------------------------
    # 3. Career relevance: 25 points
    # --------------------------------------------------

    cv_text = " ".join(
        str(data.get(section, ""))
        for section in [
            "profile",
            "education",
            "skills",
            "experience",
            "projects",
            "certifications",
            "leadership",
            "achievements",
        ]
    ).lower()

    if target_career:
        career_words = [
            word.lower()
            for word in target_career.split()
            if len(word) > 2
        ]

        matched_words = sum(
            1 for word in career_words
            if word in cv_text
        )

        relevance = (
            matched_words / len(career_words)
        ) * 25 if career_words else 12.5

    else:
        relevance = 12.5

    # --------------------------------------------------
    # 4. Skills presentation: 20 points
    # --------------------------------------------------

    skills = data.get("skills", [])

    if isinstance(skills, str):
        skills = [skill.strip() for skill in skills.split(",")]

    skill_count = len([
        skill for skill in skills if str(skill).strip()
    ])

    skills_score = min(skill_count / 5, 1) * 20

    # --------------------------------------------------
    # 5. Evidence and achievements: 20 points
    # --------------------------------------------------

    evidence_sections = [
        "projects",
        "experience",
        "leadership",
        "achievements",
    ]

    evidence_count = sum(
        1 for section in evidence_sections
        if has_content(section)
    )

    evidence_score = (evidence_count / 4) * 20

    # --------------------------------------------------
    # 6. Structure and readability: 10 points
    # --------------------------------------------------

    detected_sections = extracted_result.get(
        "sections_detected", []
    )

    section_count = len(detected_sections)

    readability_score = min(section_count / 6, 1) * 10

    # --------------------------------------------------
    # 7. Calculate final score
    # --------------------------------------------------

    scores = {
        "completeness": round(completeness, 2),
        "career_relevance": round(relevance, 2),
        "skills_presentation": round(skills_score, 2),
        "evidence_and_achievements": round(evidence_score, 2),
        "structure_and_readability": round(readability_score, 2),
    }

    total_score = round(sum(scores.values()), 2)

    if total_score >= 80:
        rating = "Excellent"
    elif total_score >= 65:
        rating = "Good"
    elif total_score >= 50:
        rating = "Needs Improvement"
    else:
        rating = "Weak"

    # --------------------------------------------------
    # 8. Generate improvement recommendations
    # --------------------------------------------------

    recommendations = []

    for section in required_sections:
        if not has_content(section):
            recommendations.append(
                f"Add or improve your {section.replace('_', ' ')} section."
            )

    for section in recommended_sections:
        if not has_content(section):
            recommendations.append(
                f"Consider including {section.replace('_', ' ')} "
                "to strengthen your CV."
            )

    if skill_count < 5:
        recommendations.append(
            "Include more relevant technical and transferable skills."
        )

    if target_career and relevance < 15:
        recommendations.append(
            "Strengthen the connection between your CV content "
            "and your target career."
        )

    return {
        "applicant_type": applicant_type,
        "target_career": target_career,
        "total_score": total_score,
        "rating": rating,
        "dimension_scores": scores,
        "recommendations": recommendations,
        "evaluation_method": "Rule-based adaptive CV evaluation",
    }
