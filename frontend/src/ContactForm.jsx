import { useState } from "react"
import { createContact, updateContact } from "./api"

const ContactForm = ({ existingContact = {}, onSaved, onCancel }) => {
  const [firstName, setFirstName] = useState(existingContact.firstName || "")
  const [lastName, setLastName] = useState(existingContact.lastName || "")
  const [email, setEmail] = useState(existingContact.email || "")
  const [error, setError] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const updating = Object.keys(existingContact).length !== 0

  const onSubmit = async (event) => {
    event.preventDefault()
    setError("")
    setIsSaving(true)

    const data = { firstName, lastName, email }

    try {
      if (updating) {
        await updateContact(existingContact.id, data)
      } else {
        await createContact(data)
      }

      const fullName = `${firstName.trim()} ${lastName.trim()}`
      onSaved(
        updating
          ? `Se actualizaron los datos de ${fullName}.`
          : `${fullName} se agregó a tus contactos.`
      )
    } catch (err) {
      // El mensaje viene de la API (por ejemplo, email repetido)
      setError(err.message)
      setIsSaving(false)
    }
  }

  let submitLabel = updating ? "Guardar cambios" : "Crear contacto"
  if (isSaving) submitLabel = "Guardando…"

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="form-row">
        <div className="field">
          <label htmlFor="firstName">Nombre</label>
          <input
            id="firstName"
            type="text"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            required
            maxLength={80}
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="lastName">Apellido</label>
          <input
            id="lastName"
            type="text"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            required
            maxLength={80}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          maxLength={120}
        />
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSaving}>
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

export default ContactForm
