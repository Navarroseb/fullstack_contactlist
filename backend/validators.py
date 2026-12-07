import re

# Formato básico de email: algo@algo.dominio, sin espacios
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

# Largo máximo de cada campo (igual que en models.py)
MAX_LENGTHS = {"firstName": 80, "lastName": 80, "email": 120}
LABELS = {"firstName": "nombre", "lastName": "apellido", "email": "email"}


def validate_contact(data, partial=False):
    """Valida y limpia los datos de un contacto.

    Devuelve (datos_limpios, None) si todo está bien,
    o (None, mensaje_de_error) si algo falla.
    Con partial=True (para editar) solo valida los campos que vienen.
    """
    if not isinstance(data, dict):
        return None, "La petición debe enviar los datos en formato JSON."

    clean = {}
    for field, max_len in MAX_LENGTHS.items():
        value = data.get(field)

        if value is None:
            if partial:
                continue
            return None, f"El campo {LABELS[field]} es obligatorio."

        if not isinstance(value, str):
            return None, f"El campo {LABELS[field]} debe ser texto."

        value = value.strip()
        if not value:
            return None, f"El campo {LABELS[field]} no puede estar vacío."
        if len(value) > max_len:
            return None, f"El campo {LABELS[field]} admite máximo {max_len} caracteres."

        clean[field] = value

    if "email" in clean:
        clean["email"] = clean["email"].lower()
        if not EMAIL_REGEX.match(clean["email"]):
            return None, "El email no tiene un formato válido."

    return clean, None