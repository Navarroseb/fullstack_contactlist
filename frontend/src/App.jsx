import { useState, useEffect, useCallback } from "react"
import ContactList from "./ContactList"
import ContactForm from "./ContactForm"
import { getContacts, deleteContact } from "./api"
import "./App.css"

function App() {
  const [contacts, setContacts] = useState([])
  const [status, setStatus] = useState("loading") // loading | ready | error
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentContact, setCurrentContact] = useState({})
  const [notice, setNotice] = useState(null) // { type: "success" | "error", text }

  const fetchContacts = useCallback(async () => {
    try {
      const data = await getContacts()
      setContacts(data.contacts)
      setStatus("ready")
    } catch {
      setStatus("error")
    }
  }, [])

  useEffect(() => {
    fetchContacts()
  }, [fetchContacts])

  // El aviso desaparece solo después de unos segundos
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  // La tecla Escape cierra el formulario
  useEffect(() => {
    if (!isModalOpen) return
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsModalOpen(false)
        setCurrentContact({})
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isModalOpen])

  const retry = () => {
    setStatus("loading")
    fetchContacts()
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setCurrentContact({})
  }

  const openCreateModal = () => {
    setCurrentContact({})
    setIsModalOpen(true)
  }

  const openEditModal = (contact) => {
    setCurrentContact(contact)
    setIsModalOpen(true)
  }

  const onSaved = (message) => {
    closeModal()
    setNotice({ type: "success", text: message })
    fetchContacts()
  }

  const onDelete = async (contact) => {
    const confirmed = window.confirm(`¿Eliminar a ${contact.firstName} ${contact.lastName}?`)
    if (!confirmed) return

    try {
      await deleteContact(contact.id)
      setNotice({ type: "success", text: `Se eliminó a ${contact.firstName} ${contact.lastName}.` })
      fetchContacts()
    } catch (error) {
      setNotice({ type: "error", text: error.message })
    }
  }

  const isEditing = Object.keys(currentContact).length > 0
  const countLabel = `${contacts.length} ${contacts.length === 1 ? "contacto" : "contactos"}`

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>Contactos</h1>
          <p className="subtitle">{status === "ready" ? countLabel : "Gestor de contactos"}</p>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          + Nuevo contacto
        </button>
      </header>

      {notice && (
        <div className={`toast toast-${notice.type}`} role="status">
          <span className="toast-icon" aria-hidden="true">
            {notice.type === "success" ? "✓" : "!"}
          </span>
          <span className="toast-text">{notice.text}</span>
          <button className="toast-close" onClick={() => setNotice(null)} aria-label="Cerrar aviso">
            ×
          </button>
        </div>
      )}

      <main className="card">
        {status === "loading" && <p className="state">Cargando contactos…</p>}

        {status === "error" && (
          <div className="state">
            <p>No se pudo conectar con el servidor. Revisa que el backend esté corriendo.</p>
            <button className="btn btn-secondary" onClick={retry}>
              Reintentar
            </button>
          </div>
        )}

        {status === "ready" && contacts.length === 0 && (
          <p className="state">Aún no tienes contactos. Crea el primero con “Nuevo contacto”.</p>
        )}

        {status === "ready" && contacts.length > 0 && (
          <ContactList contacts={contacts} onEdit={openEditModal} onDelete={onDelete} />
        )}
      </main>

      {isModalOpen && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <h2 id="modal-title">{isEditing ? "Editar contacto" : "Nuevo contacto"}</h2>
              <button className="btn-icon" onClick={closeModal} aria-label="Cerrar">
                ×
              </button>
            </div>
            <ContactForm existingContact={currentContact} onSaved={onSaved} onCancel={closeModal} />
          </div>
        </div>
      )}
    </div>
  )
}

export default App
