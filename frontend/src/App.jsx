
import { useEffect, useState } from 'react'
import './App.css'
import adminPhoto from './assets/admin.webp'

const API_URL = 'http://localhost:8080/api/employees'

const emptyForm = {
  ename: '',
  cname: '',
  designation: '',
  phno: '',
  salary: ''
}

function Icon({ name, size = 19 }) {
  const paths = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="7" r="4" />
        <path d="M2 21v-3a7 7 0 0 1 14 0v3M16 3a4 4 0 0 1 0 8M22 21v-3a7 7 0 0 0-4-6" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    building: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="1" />
        <path d="M9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1M10 21v-3h4v3" />
      </>
    ),
    wallet: (
      <>
        <rect x="3" y="5" width="18" height="15" rx="2" />
        <path d="M21 10h-6v5h6M3 8V5l15-3" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V3h8v4M3 13h18M10 13v3h4v-3" />
      </>
    ),
    edit: <path d="m14 5 5 5M4 20l5-1L21 7l-5-5L4 14z" />,
    trash: (
      <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    arrow: <path d="m9 18 6-6-6-6" />,
    camera: (
      <>
        <rect x="3" y="6" width="18" height="15" rx="2" />
        <circle cx="12" cy="13" r="4" />
        <path d="m8 6 2-3h4l2 3" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    phone: (
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 2.1L7.7 10a16 16 0 0 0 6.3 6.3l1.2-1.3a2 2 0 0 1 2.1-.6l3 .5a2 2 0 0 1 1.7 2z" />
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function App() {
  const [employees, setEmployees] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState(null)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [search, setSearch] = useState('')
  const [photo, setPhoto] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [activePage, setActivePage] = useState('dashboard')
  const [companyFilter, setCompanyFilter] = useState('')

  const notify = (text, type = 'success') => {
    setMessage(text)
    setMessageType(type)
  }

  const fetchEmployees = async () => {
    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Unable to fetch employees')
      }

      const data = await response.json()
      setEmployees(data)
    } catch {
      notify(
        'Backend connection failed. Start Spring Boot.',
        'error'
      )
    } finally {
      setFetching(false)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [])

  useEffect(() => {
    if (!showModal || loading) return

    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setShowModal(false)
      }
    }

    window.addEventListener('keydown', handleKey)

    return () => {
      window.removeEventListener('keydown', handleKey)
    }
  }, [showModal, loading])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handlePhoto = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      notify('Please select an image file.', 'error')
      return
    }

    const reader = new FileReader()

    reader.onload = () => setPhoto(reader.result)
    reader.readAsDataURL(file)
  }

  const resetForm = () => {
    setForm({ ...emptyForm })
    setPhoto('')
    setEditId(null)
    setMessage('')
  }

  const openAddForm = () => {
    resetForm()
    setShowModal(true)
  }

  const closeModal = () => {
    if (loading) return

    setShowModal(false)
    resetForm()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const employee = {
      ...form,
      salary: Number(form.salary)
    }

    try {
      const response = await fetch(
        editId !== null
          ? `${API_URL}/${editId}`
          : API_URL,
        {
          method: editId !== null ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(employee)
        }
      )

      if (!response.ok) {
        throw new Error('Operation failed')
      }

      const successMessage =
        editId !== null
          ? 'Employee updated successfully.'
          : 'Employee added successfully.'

      resetForm()
      setShowModal(false)
      notify(successMessage)
      await fetchEmployees()
    } catch {
      notify(
        'Something went wrong. Check your backend.',
        'error'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (employee) => {
    setForm({
      ename: employee.ename || '',
      cname: employee.cname || '',
      designation: employee.designation || '',
      phno: employee.phno || '',
      salary: employee.salary ?? ''
    })

    setEditId(employee.id)
    setPhoto('')
    setMessage('')
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this employee?'
      )
    ) return

    try {
      const response = await fetch(
        `${API_URL}/${id}`,
        { method: 'DELETE' }
      )

      if (!response.ok) {
        throw new Error('Delete failed')
      }

      notify('Employee deleted successfully.')
      await fetchEmployees()
    } catch {
      notify('Unable to delete employee.', 'error')
    }
  }

  const companyNames = [
    ...new Set(
      employees
        .map((employee) => employee.cname)
        .filter(Boolean)
    )
  ].sort()

  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch = [
      employee.ename,
      employee.cname,
      employee.designation,
      employee.phno
    ]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesCompany =
      !companyFilter ||
      employee.cname === companyFilter

    return matchesSearch && matchesCompany
  })

  const totalSalary = employees.reduce(
    (sum, employee) =>
      sum + Number(employee.salary || 0),
    0
  )

  const averageSalary = employees.length
    ? totalSalary / employees.length
    : 0

  const currency = (value) =>
    Number(value || 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    })

  const initials = (name) =>
    (name || 'Employee')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase()

  const stats = [
    {
      label: 'Total employees',
      value: employees.length,
      icon: 'users',
      description: 'Registered workforce'
    },
    {
      label: 'Companies',
      value: companyNames.length,
      icon: 'building',
      description: 'Associated organizations'
    },
    {
      label: 'Total payroll',
      value: currency(totalSalary),
      icon: 'wallet',
      description: 'Combined recorded salaries'
    },
    {
      label: 'Average salary',
      value: currency(averageSalary),
      icon: 'briefcase',
      description: 'Per employee'
    }
  ]

  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  return (
    <div className="app-layout">

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-mark">E.</div>

          <div>
            <h1>Employix</h1>
            <p>WORKFORCE MANAGEMENT</p>
          </div>
        </div>

        <div className="navigation-label">
          WORKSPACE
        </div>

        <nav className="navigation">

          <button
            className={`nav-link ${
              activePage === 'dashboard' ? 'active' : ''
            }`}
            onClick={() => setActivePage('dashboard')}
          >
            <Icon name="dashboard" />
            <span>Overview</span>
          </button>

          <button
            className={`nav-link ${
              activePage === 'employees' ? 'active' : ''
            }`}
            onClick={() => setActivePage('employees')}
          >
            <Icon name="users" />
            <span>Employees</span>
          </button>

          <button
            className="nav-link"
            onClick={openAddForm}
          >
            <Icon name="plus" />
            <span>Add employee</span>
          </button>

        </nav>

        <div className="sidebar-bottom">
          <div className="workspace-caption">
            YOUR WORKSPACE
          </div>

          <h3>People first.</h3>

          <p>
            Manage your workforce with clarity
            and confidence.
          </p>
        </div>

        <div className="sidebar-profile">

          <div className="profile-header">

            <div className="profile-avatar">
              <img
                src={adminPhoto}
                alt="Devandla Raju"
              />
            </div>

            <div className="profile-info">
              <strong>Devandla Raju</strong>
              <span>Administrator</span>
            </div>

          </div>

          <div className="profile-contact">

            <a href="mailto:devandla.raju6971@gmail.com">
              devandla.raju6971@gmail.com
            </a>

            <a href="tel:+918106086935">
              +91 8106086935
            </a>

          </div>

        </div>

      </aside>

      <main className="main-content">

        <header className="top-header">

          <div className="breadcrumb">
            Workspace

            <Icon name="arrow" size={13} />

            <strong>
              {activePage === 'dashboard'
                ? 'Overview'
                : 'Employees'}
            </strong>
          </div>

          <div className="header-date">
            {today}
          </div>

        </header>

        <div className="page-content">

          <section className="page-heading">

            <div>
              <p className="eyebrow">
                EMPLOYEE MANAGEMENT
              </p>

              <h1>
                {activePage === 'dashboard'
                  ? 'Workforce overview'
                  : 'Employee directory'}
              </h1>

              <p className="page-description">
                A better way to organize and manage your people.
              </p>
            </div>

            <button
              className="primary-btn"
              onClick={openAddForm}
            >
              <Icon name="plus" size={17} />
              Add employee
            </button>

          </section>

          {message && !showModal && (
            <div
              className={`status-message ${messageType}`}
              role="status"
            >
              {message}

              <button
                className="icon-button"
                onClick={() => setMessage('')}
                aria-label="Dismiss message"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          )}

          {activePage === 'dashboard' && (
            <section className="stats-grid">

              {stats.map((stat) => (
                <div
                  className="stat-card"
                  key={stat.label}
                >
                  <div className="stat-top">

                    <span>{stat.label}</span>

                    <div className="stat-icon">
                      <Icon name={stat.icon} />
                    </div>

                  </div>

                  <h2>{stat.value}</h2>
                  <p>{stat.description}</p>

                </div>
              ))}

            </section>
          )}

          <section className="table-card">

            <div className="section-heading">

              <div>
                <h2>All employees</h2>
                <p>View and manage employee records.</p>
              </div>

              <span className="record-count">
                {filteredEmployees.length} records
              </span>

            </div>

            <div className="table-toolbar">

              <div className="search-box">

                <Icon name="search" size={17} />

                <input
                  type="search"
                  placeholder="Search employees..."
                  aria-label="Search employees"
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                />

              </div>

              <select
                className="filter-select"
                aria-label="Filter by company"
                value={companyFilter}
                onChange={(e) =>
                  setCompanyFilter(e.target.value)
                }
              >

                <option value="">All companies</option>

                {companyNames.map((company) => (
                  <option
                    key={company}
                    value={company}
                  >
                    {company}
                  </option>
                ))}

              </select>

            </div>

            <div className="table-wrapper">

              <table>

                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Company</th>
                    <th>Designation</th>
                    <th>Phone number</th>
                    <th>Salary</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {fetching ? (

                    <tr>
                      <td colSpan="6" className="empty-row">
                        Loading employees...
                      </td>
                    </tr>

                  ) : filteredEmployees.length === 0 ? (

                    <tr>
                      <td colSpan="6" className="empty-row">

                        <div className="empty-icon">
                          <Icon name="users" size={27} />
                        </div>

                        <h3>No employees found</h3>

                        <p>
                          {search || companyFilter
                            ? 'Try changing your search or filter.'
                            : 'Add an employee to get started.'}
                        </p>

                      </td>
                    </tr>

                  ) : (

                    filteredEmployees.map((employee) => (

                      <tr key={employee.id}>

                        <td>

                          <div className="employee-name">

                            <div className="employee-avatar">
                              {initials(employee.ename)}
                            </div>

                            <strong>{employee.ename}</strong>

                          </div>

                        </td>

                        <td>{employee.cname}</td>

                        <td>{employee.designation}</td>

                        <td>{employee.phno}</td>

                        <td className="salary-cell">
                          {currency(employee.salary)}
                        </td>

                        <td>

                          <div className="action-buttons">

                            <button
                              className="edit-button"
                              onClick={() =>
                                handleEdit(employee)
                              }
                              title="Edit employee"
                              aria-label={`Edit ${employee.ename}`}
                            >
                              <Icon name="edit" size={15} />
                            </button>

                            <button
                              className="delete-button"
                              onClick={() =>
                                handleDelete(employee.id)
                              }
                              title="Delete employee"
                              aria-label={`Delete ${employee.ename}`}
                            >
                              <Icon name="trash" size={15} />
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

            <div className="table-footer">
              Showing {filteredEmployees.length} of{' '}
              {employees.length} employees
            </div>

          </section>

          <footer className="footer">
            <span>© 2026 Employix</span>
            <span>Designed for a better workplace.</span>
          </footer>

        </div>

      </main>

      {showModal && (

        <div
          className="modal-overlay"
          onClick={closeModal}
        >

          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">

              <div>

                <p className="eyebrow">
                  EMPLOYEE RECORD
                </p>

                <h2 id="modal-title">
                  {editId !== null
                    ? 'Edit employee'
                    : 'New employee'}
                </h2>

                <p>Enter the employee information below.</p>

              </div>

              <button
                className="icon-button"
                onClick={closeModal}
                disabled={loading}
                aria-label="Close form"
              >
                <Icon name="close" />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="photo-upload">

                <div className="photo-preview">

                  {photo ? (
                    <img
                      src={photo}
                      alt="Employee photo preview"
                    />
                  ) : (
                    <Icon name="users" size={25} />
                  )}

                </div>

                <div>

                  <label
                    className="upload-label"
                    htmlFor="photo-upload"
                  >
                    <Icon name="camera" size={15} />
                    Preview photo
                  </label>

                  <p>Optional · Preview only</p>

                  <input
                    id="photo-upload"
                    type="file"
                    accept="image/*"
                    onChange={handlePhoto}
                  />

                </div>

              </div>

              <div className="form-grid">

                <label>
                  Employee name

                  <input
                    name="ename"
                    placeholder="Full name"
                    value={form.ename}
                    onChange={handleChange}
                    required
                    autoFocus
                  />

                </label>

                <label>
                  Company name

                  <input
                    name="cname"
                    placeholder="Company name"
                    value={form.cname}
                    onChange={handleChange}
                    required
                  />

                </label>

                <label>
                  Designation

                  <input
                    name="designation"
                    placeholder="Job designation"
                    value={form.designation}
                    onChange={handleChange}
                    required
                  />

                </label>

                <label>
                  Phone number

                  <input
                    name="phno"
                    type="tel"
                    placeholder="Phone number"
                    value={form.phno}
                    onChange={handleChange}
                    required
                  />

                </label>

                <label className="full-width">
                  Salary (₹)

                  <input
                    name="salary"
                    type="number"
                    placeholder="Enter salary"
                    value={form.salary}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                  />

                </label>

              </div>

              {message && (
                <p className={`status-message ${messageType}`}>
                  {message}
                </p>
              )}

              <div className="form-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeModal}
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={loading}
                >
                  {loading
                    ? 'Saving...'
                    : editId !== null
                      ? 'Save changes'
                      : 'Add employee'}
                </button>

              </div>

            </form>

          </section>

        </div>

      )}

    </div>
  )
}

export default App
