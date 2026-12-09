
import re


SECTION_ALIASES = {
    "personal_details": [
        "personal details",
        "personal information",
        "contact information",
        "contact details",
    ],
    "profile": [
        "profile",
        "personal profile",
        "professional summary",
        "career objective",
        "objective",
        "about me",
    ],
    "education": [
        "education",
        "academic background",
        "educational background",
        "academic qualifications",
    ],
    "skills": [
        "skills",
        "technical skills",
        "soft skills",
        "core competencies",
        "competencies",
        "key skills",
    ],
    "experience": [
        "experience",
        "work experience",
        "professional experience",
        "internship experience",
        "employment history",
        "volunteer experience",
    ],
    "projects": [
        "projects",
        "academic projects",
        "personal projects",
        "school projects",
    ],
    "certifications": [
        "certifications",
        "certificates",
        "professional certifications",
        "training",
        "courses and certifications",
    ],
    "leadership": [
        "leadership",
        "leadership experience",
        "extracurricular activities",
        "activities",
        "volunteering",
    ],
    "achievements": [
        "achievements",
        "awards",
        "honours",
        "honors",
        "accomplishments",
    ],
    "languages": [
        "languages",
        "language proficiency",
    ],
    "interests": [
        "interests",
        "hobbies",
    ],
    "references": [
        "references",
        "referees",
    ],
}


def clean_text(text):
    return re.sub(r"\s+", " ", text).strip()


def normalise_heading(line):
    line = line.lower().strip()

    # Remove numbering such as 1., 2), or 3.1
    line = re.sub(r"^\d+(?:\.\d+)*[.)]?\s*", "", line)

    # Remove common heading punctuation
    line = re.sub(r"[:\-–—\s]+$", "", line)

    return line.strip()


def extract_contact_information(text):
    email_match = re.search(
        r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b",
        text,
        re.IGNORECASE,
    )

    phone_match = re.search(
        r"(?<!\w)(?:\+?\d[\d\s().-]{7,}\d)(?!\w)",
        text,
    )

    name_match = re.search(
        r"(?im)^\s*name\s*:\s*(.+)$",
        text,
    )

    location_match = re.search(
        r"(?im)^\s*(?:location|address)\s*:\s*(.+)$",
        text,
    )

    return {
        "name": clean_text(name_match.group(1)) if name_match else None,
        "email": email_match.group(0) if email_match else None,
        "phone": clean_text(phone_match.group(0)) if phone_match else None,
        "location": clean_text(location_match.group(1)) if location_match else None,
    }


def extract_sections(text):
    sections = {
        section: []
        for section in SECTION_ALIASES
    }

    heading_lookup = {
        alias: section
        for section, aliases in SECTION_ALIASES.items()
        for alias in aliases
    }

    current_section = None

    for line in text.splitlines():
        line = line.strip()

        if not line:
            continue

        heading = normalise_heading(line)

        if heading in heading_lookup:
            current_section = heading_lookup[heading]
            continue

        if current_section:
            sections[current_section].append(line)

    return {
        section: "\n".join(content).strip()
        for section, content in sections.items()
    }


def extract_skills(skills_text):
    if not skills_text:
        return []

    skills = re.split(r"[,;|\n]", skills_text)

    return [
        clean_text(skill)
        for skill in skills
        if clean_text(skill)
    ]


def extract_cv_information(text):
    sections = extract_sections(text)
    contact = extract_contact_information(text)

    structured_data = {
        "personal_details": contact,
        "profile": sections["profile"],
        "education": sections["education"],
        "skills": extract_skills(sections["skills"]),
        "experience": sections["experience"],
        "projects": sections["projects"],
        "certifications": sections["certifications"],
        "leadership": sections["leadership"],
        "achievements": sections["achievements"],
        "languages": sections["languages"],
        "interests": sections["interests"],
        "references": sections["references"],
    }

    # Check actual personal information, not the presence
    # of a section heading.
    missing_sections = [
        section
        for section, content in sections.items()
        if section != "personal_details" and not content
    ]


    missing_personal_details = [
        field
        for field, value in contact.items()
        if not value
    ]

    has_contact_method = bool(
        contact["email"] or contact["phone"]
    )

    if not contact["name"] or not has_contact_method:
        missing_sections.append("personal_details")

    return {
        "structured_data": structured_data,
        "sections_detected": [
            section
            for section, content in sections.items()
            if content
        ],
        "missing_sections": missing_sections,
        "missing_personal_details": missing_personal_details,
    }
