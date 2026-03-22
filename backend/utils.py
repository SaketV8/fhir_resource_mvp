import json

# utility func to parse the data

def parse_ndjson(content: bytes):
    lines = content.decode("utf-8").splitlines()
    resources = []

    for line in lines:
        if not line.strip():
            continue
        try:
            resources.append(json.loads(line))
        except:
            pass

    return resources


def get_patient_id(ref):
    if not ref:
        return None
    return ref.split("/")[-1] if "/" in ref else ref


def get_display(code):
    if not code:
        return "Unknown"

    if code.get("text"):
        return code["text"]

    for c in code.get("coding", []):
        if c.get("display"):
            return c["display"]

    return "Unknown"


def process_resources(all_resources):
    patients = []
    observations = []

    for r in all_resources:
        if r.get("resourceType") == "Patient":
            name = r.get("name", [{}])[0]
            patients.append({
                "id": r.get("id"),
                "name": (
                    " ".join(name.get("given", [])) +
                    " " + name.get("family", "")
                ).strip(),
                "gender": r.get("gender"),
                "birthDate": r.get("birthDate")
            })

        elif r.get("resourceType") == "Observation":
            patient_id = get_patient_id(
                r.get("subject", {}).get("reference")
            )

            observations.append({
                "id": r.get("id"),
                "patientId": patient_id,
                "type": get_display(r.get("code")),
                "value": (
                    (r.get("valueQuantity") or {}).get("value")
                    or r.get("valueString")
                ),
                "unit": (r.get("valueQuantity") or {}).get("unit"),
                "date": r.get("effectiveDateTime")
            })

    return {
        "patients": patients,
        "observations": observations
    }
