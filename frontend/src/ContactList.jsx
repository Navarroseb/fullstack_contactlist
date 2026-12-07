const getInitials = (contact) =>
  `${contact.firstName.charAt(0)}${contact.lastName.charAt(0)}`.toUpperCase()

const ContactList = ({ contacts, onEdit, onDelete }) => {
  return (
    <table className="contacts-table">
      <thead>
        <tr>
          <th>Nombre</th>
          <th>Email</th>
          <th className="actions-col">Acciones</th>
        </tr>
      </thead>
      <tbody>
        {contacts.map((contact) => (
          <tr key={contact.id}>
            <td>
              <div className="person">
                <span className="avatar" aria-hidden="true">
                  {getInitials(contact)}
                </span>
                <span className="person-name">
                  {contact.firstName} {contact.lastName}
                </span>
              </div>
            </td>
            <td className="email">{contact.email}</td>
            <td>
              <div className="actions">
                <button className="btn btn-secondary btn-sm" onClick={() => onEdit(contact)}>
                  Editar
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => onDelete(contact)}>
                  Eliminar
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default ContactList
