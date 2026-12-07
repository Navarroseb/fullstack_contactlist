// Dirección de la API: se puede cambiar con la variable VITE_API_URL
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: options.body ? { "Content-Type": "application/json" } : undefined,
    })
  } catch {
    throw new Error("No se pudo conectar con el servidor.")
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || "Ocurrió un error inesperado.")
  }
  return data
}

export const getContacts = () => request("/contacts")

export const createContact = (contact) =>
  request("/create_contact", { method: "POST", body: JSON.stringify(contact) })

export const updateContact = (id, contact) =>
  request(`/update_contact/${id}`, { method: "PATCH", body: JSON.stringify(contact) })

export const deleteContact = (id) =>
  request(`/delete_contact/${id}`, { method: "DELETE" })
