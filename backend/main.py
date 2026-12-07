import os
from flask import request, jsonify
from sqlalchemy.exc import IntegrityError
from werkzeug.exceptions import HTTPException
from config import app, db
from models import Contact
from validators import validate_contact


# ---------- Manejo global de errores ----------

@app.errorhandler(HTTPException)
def handle_http_error(error):
    # Errores HTTP conocidos (404, 405, 415...) siempre en JSON, nunca en HTML
    return jsonify({"message": error.description}), error.code


@app.errorhandler(Exception)
def handle_unexpected_error(error):
    # El detalle queda solo en el log del servidor; al cliente, un mensaje genérico
    db.session.rollback()
    app.logger.exception("Error inesperado")
    return jsonify({"message": "Ocurrió un error interno. Intenta de nuevo más tarde."}), 500


def save_changes():
    # Guarda en la base de datos. Si el email ya existe, deshace y avisa sin exponer detalles.
    try:
        db.session.commit()
        return None
    except IntegrityError:
        db.session.rollback()
        return jsonify({"message": "Ya existe un contacto con ese email."}), 409


# ---------- Rutas ----------

@app.route("/contacts", methods=["GET"])
def get_contacts():
    contacts = Contact.query.all()
    json_contacts = [contact.to_json() for contact in contacts]
    return jsonify({"contacts": json_contacts})


@app.route("/create_contact", methods=["POST"])
def create_contact():
    data, error = validate_contact(request.get_json(silent=True))
    if error:
        return jsonify({"message": error}), 400

    new_contact = Contact(
        first_name=data["firstName"],
        last_name=data["lastName"],
        email=data["email"],
    )
    db.session.add(new_contact)

    error = save_changes()
    if error:
        return error

    return jsonify({"message": "Contacto creado."}), 201


@app.route("/update_contact/<int:user_id>", methods=["PATCH"])
def update_contact(user_id):
    contact = db.session.get(Contact, user_id)

    if not contact:
        return jsonify({"message": "Contacto no encontrado."}), 404

    data, error = validate_contact(request.get_json(silent=True), partial=True)
    if error:
        return jsonify({"message": error}), 400

    contact.first_name = data.get("firstName", contact.first_name)
    contact.last_name = data.get("lastName", contact.last_name)
    contact.email = data.get("email", contact.email)

    error = save_changes()
    if error:
        return error

    return jsonify({"message": "Contacto actualizado."}), 200


@app.route("/delete_contact/<int:user_id>", methods=["DELETE"])
def delete_contact(user_id):
    contact = db.session.get(Contact, user_id)

    if not contact:
        return jsonify({"message": "Contacto no encontrado."}), 404

    db.session.delete(contact)
    db.session.commit()

    return jsonify({"message": "Contacto eliminado."}), 200


if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    # El modo debug solo se activa si .env lo pide explícitamente
    debug_mode = os.getenv("FLASK_DEBUG", "0") == "1"
    app.run(debug=debug_mode)
