import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Building2, ChevronLeft, ChevronRight, LayoutDashboard, LogOut, Menu, Plus, Search, ShieldCheck, Trash2, Users, X, Pencil, UserRound, Layers3 } from 'lucide-react'
import { authApi, errorMessage, residentsApi, unitTypesApi, unitsApi, usersApi } from './api'
import type { AdminUser, Page, Resident, Unit, UnitType } from './types'

const sectionNav = [
  { key: 'users', label: 'Users', icon: Users },
  { key: 'units', label: 'Units', icon: Building2 },
  { key: 'unit-types', label: 'Unit Types', icon: Layers3 },
  { key: 'residents', label: 'Residents', icon: UserRound },
] as const
type Section = (typeof sectionNav)[number]['key']
const nav = [{ key: 'overview', label: 'Overview', icon: LayoutDashboard }, ...sectionNav] as const

function Protected({ children }: { children: ReactNode }) {
  return localStorage.getItem('pms_token') ? <>{children}</> : <Navigate to="/login" replace />
}
function Shell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const isDemo = localStorage.getItem('pms_role') === 'DEMO'
  const active = location.pathname === '/'
    ? 'overview'
    : nav.find(n => location.pathname.includes(n.key))?.key
  const title = nav.find(n => n.key === active)?.label || 'Overview'
  const logout = () => {
    authApi.logout()
    window.location.replace('/login')
  }
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Building2 size={21}/></div><div><strong>Haven</strong><span>PROPERTY MANAGEMENT</span></div><button className="icon-btn mobile-close" onClick={() => setMobileOpen(false)}><X size={18}/></button></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav>{nav.map(item => <Link key={item.key} to={item.key === 'overview' ? '/' : `/${item.key}`} onClick={() => setMobileOpen(false)} className={`nav-link ${active === item.key ? 'active' : ''}`}><item.icon size={18}/><span>{item.label}</span></Link>)}</nav>
      <div className="sidebar-bottom"><div className="secure-note"><ShieldCheck size={17}/><span>{isDemo ? 'Demo workspace' : 'Admin workspace'}<br/><small>{isDemo ? 'Users are view-only' : 'Secure access enabled'}</small></span></div><button className="nav-link logout" onClick={logout}><LogOut size={18}/>Sign out</button></div>
    </aside>
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close menu"/>}
    <main className="main-area">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMobileOpen(true)}><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <strong>{title}</strong></div><div className="topbar-right"><div className="admin-avatar">{isDemo ? 'DT' : 'SA'}</div><div className="admin-meta"><b>{localStorage.getItem('pms_username') || 'Administrator'}</b><span>{isDemo ? 'Demo test user' : 'Administrator'}</span></div></div></header>
      <div className="page-content">{children}</div>
    </main>
  </div>
}

function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [showBackendNotice, setShowBackendNotice] = useState(true)
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      await authApi.login(username, password)
      navigate('/')
    }
    catch (err) { setError(errorMessage(err)) }
    finally { setBusy(false) }
  }
  async function submitDemo() {
    setBusy(true); setError('')
    try { await authApi.demoLogin(); navigate('/') }
    catch (err) { setError(errorMessage(err)) }
    finally { setBusy(false) }
  }
  return <div className="login-page">
    {showBackendNotice && <div className="modal-backdrop backend-notice-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setShowBackendNotice(false) }}>
      <div className="backend-notice-modal" role="dialog" aria-modal="true" aria-labelledby="backend-notice-title">
        <button type="button" className="icon-btn backend-notice-close" onClick={() => setShowBackendNotice(false)} aria-label="Close notice"><X size={18}/></button>
        <div className="backend-notice-icon"><ShieldCheck size={23}/></div>
        <h2 id="backend-notice-title">Before you log in</h2>
        <p><strong>Note:</strong> The backend runs on Render's free tier and may take up to 2 minutes to wake up after inactivity. Please wait while the service starts before trying to log in again. Thank you for your patience!</p>
        <button type="button" className="btn primary full" onClick={() => setShowBackendNotice(false)}>Got it</button>
      </div>
    </div>}
    <div className="login-panel">
      <div className="login-brand"><div className="brand-mark"><Building2 size={23}/></div><div><strong>Haven</strong><span>PROPERTY MANAGEMENT</span></div></div>
      <div className="login-intro"><span className="eyebrow">ADMIN PORTAL | TEST VERSION 1.1</span><h1>Welcome back</h1><p>Sign in to manage your properties, units, and residents.</p></div>
      <form onSubmit={submit} className="form-stack">
        <label>Username<input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required placeholder="Enter your username"/></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required placeholder="Enter your password"/></label>
        {error && <div className="alert error">{error}</div>}
        <button className="btn primary full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ChevronRight size={17}/></button>
      </form>
      <div className="demo-access">
        <div><span className="eyebrow">QUICK DEMO</span><strong>Quick Demo Test User</strong><p>Explore units, unit types, and residents. User management is restricted.</p></div>
        <button type="button" className="btn secondary full" onClick={submitDemo} disabled={busy}>{busy ? 'Opening demo…' : 'Continue as demo user'} <ChevronRight size={17}/></button>
      </div>
      <div className="login-foot"><ShieldCheck size={15}/> Secure administrator access</div>
      <div className="login-attribution"><span>Test version 1.1 made by cyqatester</span><a href="https://github.com/cyqatester" target="_blank" rel="noreferrer">GitHub: https://github.com/cyqatester</a></div>
    </div>
    <div className="login-aside"><div className="aside-copy"><span>PROPERTY OPERATIONS, SIMPLIFIED</span><h2>Everything about your property, in one place.</h2><p>A clear view of your units, residents, and the people who keep your community running.</p></div><div className="aside-art"><div className="art-building"><div/><div/><div/><div/><div/><div/><div/><div/><div/><div/><div/><div/></div></div></div>
  </div>
}

type OverviewCounts = Record<Section, number>
function Overview() {
  const [counts, setCounts] = useState<OverviewCounts | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    async function loadCounts() {
      setLoading(true)
      setError('')
      try {
        const [users, units, unitTypes, residents] = await Promise.all([
          usersApi.list({ page: 0, size: 1 }),
          unitsApi.list({ page: 0, size: 1 }),
          unitTypesApi.list({ page: 0, size: 1 }),
          residentsApi.list({ page: 0, size: 1 }),
        ])
        if (alive) {
          setCounts({
            users: users.totalElements,
            units: units.totalElements,
            'unit-types': unitTypes.totalElements,
            residents: residents.totalElements,
          })
        }
      } catch (e) {
        if (alive) setError(errorMessage(e))
      } finally {
        if (alive) setLoading(false)
      }
    }
    void loadCounts()
    return () => { alive = false }
  }, [])

  const cards = [
    { key: 'users', label: 'Users', description: 'Registered accounts', icon: Users },
    { key: 'units', label: 'Units', description: 'Managed property units', icon: Building2 },
    { key: 'unit-types', label: 'Unit Types', description: 'Available unit categories', icon: Layers3 },
    { key: 'residents', label: 'Residents', description: 'People in your community', icon: UserRound },
  ] as const

  return <div className="dashboard overview-dashboard">
    <div className="page-heading">
      <div><div className="eyebrow">PROPERTY MANAGEMENT</div><h1>Overview</h1><p>A snapshot of your users, units, and residents.</p></div>
      <span className="overview-live"><span/>Workspace totals</span>
    </div>
    {error && <div className="alert error overview-error">{error}</div>}
    <div className="overview-grid">
      {cards.map(({ key, label, description, icon: Icon }) => (
        <Link key={key} to={`/${key}`} className={`overview-card overview-card-${key}`}>
          <div className="overview-card-top">
            <div className="overview-card-icon"><Icon size={20}/></div>
            <span className="overview-card-link">View list <ChevronRight size={15}/></span>
          </div>
          <span className="overview-card-label">{label}</span>
          <strong className="overview-card-count">{loading ? '…' : counts?.[key] ?? '—'}</strong>
          <span className="overview-card-description">{description}</span>
        </Link>
      ))}
    </div>
  </div>
}

type Entity = AdminUser | Unit | UnitType | Resident
function Dashboard({ section }: { section: Section }) {
  const isDemo = localStorage.getItem('pms_role') === 'DEMO'
  const readOnly = section === 'users' && isDemo
  const config = {
    users: { title: 'Users', subtitle: isDemo ? 'View administrator accounts in read-only mode.' : 'Manage administrator accounts and access.', singular: 'User', icon: Users },
    units: { title: 'Units', subtitle: 'Manage property units and their unit types.', singular: 'Unit', icon: Building2 },
    'unit-types': { title: 'Unit Types', subtitle: 'Organize units by their property type.', singular: 'Unit Type', icon: Layers3 },
    residents: { title: 'Residents', subtitle: 'Keep resident contact and unit information up to date.', singular: 'Resident', icon: UserRound },
  }[section]
  const emptyPage = (): Page<Entity> => ({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0, first: true, last: true })
  const [pages, setPages] = useState<Record<Section, Page<Entity>>>(() => ({
    users: emptyPage(),
    units: emptyPage(),
    'unit-types': emptyPage(),
    residents: emptyPage(),
  }))
  const page = pages[section]
  const [unitTypes, setUnitTypes] = useState<UnitType[]>([])
  const [searches, setSearches] = useState<Record<Section, string>>({
    users: '',
    units: '',
    'unit-types': '',
    residents: '',
  })
  const search = searches[section]
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState<Entity | 'new' | null>(null)
  const [refresh, setRefresh] = useState(0)
  const [confirmDelete, setConfirmDelete] = useState<Entity | null>(null)
  const [notice, setNotice] = useState('')
  const Icon = config.icon
  const currentUsername = (localStorage.getItem('pms_username') || '').trim().toLowerCase()
  const columnCount = (section === 'residents' ? 4 : section === 'users' || section === 'units' ? 3 : 2) + (readOnly ? 0 : 1)

  function updateSearch(value: string) {
    setSearches(p => ({ ...p, [section]: value }))
    setPages(p => ({ ...p, [section]: { ...p[section], page: 0 } }))
  }
  useEffect(() => {
    if (section !== 'units') return
    unitTypesApi.options().then(setUnitTypes).catch(() => setUnitTypes([]))
  }, [section])
  useEffect(() => {
    let alive = true
    setLoading(true); setError('')
    const load = async () => {
      try {
        const p = { search, page: page.page, size: 10 }
        let data: Page<Entity>
        if (section === 'users') data = await usersApi.list(p) as Page<Entity>
        else if (section === 'units') data = await unitsApi.list(p) as Page<Entity>
        else if (section === 'unit-types') data = await unitTypesApi.list(p) as Page<Entity>
        else data = await residentsApi.list(p) as Page<Entity>
        if (alive) setPages(pages => ({ ...pages, [section]: data }))
      } catch (e) { if (alive) setError(errorMessage(e)) }
      finally { if (alive) setLoading(false) }
    }
    load()
    return () => { alive = false }
  }, [section, search, page.page, refresh])

  async function remove() {
    if (!confirmDelete) return
    if (section === 'users' && 'username' in confirmDelete) {
      const username = confirmDelete.username.trim().toLowerCase()
      if (username === 'superadmin' || (currentUsername && username === currentUsername)) {
        setError(username === 'superadmin' ? 'The superadmin account cannot be deleted.' : 'You cannot delete your own account.')
        setConfirmDelete(null)
        return
      }
    }
    try {
      if (section === 'users') await usersApi.remove(confirmDelete.id)
      else if (section === 'units') await unitsApi.remove(confirmDelete.id)
      else if (section === 'unit-types') await unitTypesApi.remove(confirmDelete.id)
      else await residentsApi.remove(confirmDelete.id)
      setConfirmDelete(null); setNotice(`${config.singular} deleted.`); setRefresh(x => x + 1)
    } catch (e) { setError(errorMessage(e)); setConfirmDelete(null) }
  }
  async function saved() { setModal(null); setNotice(`${config.singular} saved successfully.`); setRefresh(x => x + 1) }
  const rows = page.content || []
  return <div className="dashboard">
    <div className="page-heading"><div><div className="eyebrow">PROPERTY MANAGEMENT</div><h1>{config.title}</h1><p>{config.subtitle}</p></div>{!readOnly && <button className="btn primary" onClick={() => setModal('new')}><Plus size={17}/> Add {config.singular}</button>}</div>
    <div className="stat-strip"><div className="stat-icon"><Icon size={20}/></div><div><span>Total {config.title.toLowerCase()}</span><strong>{page.totalElements.toLocaleString()}</strong></div><div className="stat-divider"/><div className="stat-note">Records in your property workspace</div></div>
    <div className="table-card">
      <div className="table-toolbar"><div><h2>All {config.title}</h2><span>{page.totalElements} records</span></div><div className="search-wrap"><Search size={17}/><input value={search} onChange={e => updateSearch(e.target.value)} placeholder={`Search ${config.title.toLowerCase()}…`} aria-label={`Search ${config.title}`}/>{search && <button className="clear-search" onClick={() => updateSearch('')}><X size={14}/></button>}</div></div>
      {notice && <div className="alert success">{notice}<button onClick={() => setNotice('')}><X size={14}/></button></div>}
      {error && <div className="alert error">{error}</div>}
      <div className="table-scroll"><table><thead><tr>{section === 'users' ? <><th>NAME</th><th>USERNAME</th><th>ACCESS</th></> : section === 'units' ? <><th>UNIT NAME</th><th>UNIT TYPE</th><th>OWNER</th></> : section === 'unit-types' ? <><th>UNIT TYPE</th><th>REFERENCE</th></> : <><th>RESIDENT</th><th>CONTACT</th><th>EMAIL</th><th>UNIT</th></>}{!readOnly && <th className="actions-heading">ACTIONS</th>}</tr></thead><tbody>
      {loading ? <tr><td colSpan={columnCount} className="empty-state">Loading records…</td></tr> : rows.length === 0 ? <tr><td colSpan={columnCount} className="empty-state"><div className="empty-icon"><Icon size={22}/></div><b>No {config.title.toLowerCase()} found</b><span>{search ? 'Try a different search term.' : `Add your first ${config.singular.toLowerCase()} to get started.`}</span></td></tr> : rows.map((raw) => {
        const item = raw as any
        const username = String(item.username || '').trim().toLowerCase()
        const isSuper = section === 'users' && username === 'superadmin'
        const isSelf = section === 'users' && !!currentUsername && username === currentUsername
        return <tr key={item.id}>
          {section === 'users' && <><td><div className="person-cell"><div className="table-avatar">{`${item.firstName?.[0] || ''}${item.lastName?.[0] || ''}`}</div><b>{item.firstName} {item.lastName}</b></div></td><td className="muted-cell">{item.username}</td><td><span className={`pill ${isSuper ? 'pill-purple' : item.role === 'DEMO' ? 'pill-neutral' : 'pill-blue'}`}>{isSuper ? 'Super Admin' : item.role === 'DEMO' ? 'Demo User' : 'Admin'}</span></td></>}
          {section === 'units' && <><td><b>{item.name}</b></td><td>{item.unitTypeName || item.unitType?.name || unitTypes.find((type) => type.id === item.unitTypeId)?.name || '—'}</td><td>{item.owner || item.ownerName || '—'}</td></>}
          {section === 'unit-types' && <><td><b>{item.name}</b></td><td><span className="pill pill-neutral">Unit category</span></td></>}
          {section === 'residents' && <><td><div className="person-cell"><div className="table-avatar">{`${item.firstName?.[0] || ''}${item.lastName?.[0] || ''}`}</div><b>{item.firstName} {item.lastName}</b></div></td><td>{item.contactNo}</td><td className="muted-cell">{item.email}</td><td>{item.unitName || item.unit?.name || '—'}</td></>}
          {!readOnly && <td><div className="row-actions"><button className="icon-btn" title="Edit" onClick={() => setModal(item)}><Pencil size={16}/></button><button className="icon-btn danger-icon" title={isSuper ? 'Super admin is protected' : isSelf ? 'You cannot delete your own account' : 'Delete'} disabled={isSuper || isSelf} onClick={() => setConfirmDelete(item)}><Trash2 size={16}/></button></div></td>}
        </tr>
      })}</tbody></table></div>
      <div className="table-footer"><span>Showing {rows.length ? page.page * page.size + 1 : 0}–{page.page * page.size + rows.length} of {page.totalElements}</span><div className="pagination"><button className="icon-btn" disabled={page.first || loading} onClick={() => setPages(p => ({ ...p, [section]: { ...p[section], page: Math.max(0, p[section].page - 1) } }))}><ChevronLeft size={17}/></button><span>Page <b>{page.totalPages ? page.page + 1 : 0}</b> of {page.totalPages}</span><button className="icon-btn" disabled={page.last || loading} onClick={() => setPages(p => ({ ...p, [section]: { ...p[section], page: p[section].page + 1 } }))}><ChevronRight size={17}/></button></div></div>
    </div>
    {modal && <EntityModal section={section} initial={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSaved={saved}/>}
    {confirmDelete && <div className="modal-backdrop"><div className="confirm-dialog"><div className="confirm-icon"><Trash2 size={21}/></div><h2>Delete {config.singular.toLowerCase()}?</h2><p>This action cannot be undone. The record will be permanently removed.</p><div className="modal-actions"><button className="btn secondary" onClick={() => setConfirmDelete(null)}>Cancel</button><button className="btn danger" onClick={remove}>Delete</button></div></div></div>}
  </div>
}

function EntityModal({ section, initial, onClose, onSaved }: { section: Section; initial: Entity | null; onClose: () => void; onSaved: () => void }) {
  const editing = !!initial
  const [values, setValues] = useState<Record<string, string>>(() => {
    const x = (initial || {}) as any
    return { firstName: x.firstName || '', lastName: x.lastName || '', username: x.username || '', password: '', name: x.name || '', unitTypeId: String(x.unitTypeId || x.unitType?.id || ''), contactNo: x.contactNo || '', email: x.email || '', unitId: String(x.unitId || '') }
  })
  const [unitTypes, setUnitTypes] = useState<UnitType[]>([])
  const [unitOptions, setUnitOptions] = useState<Unit[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const title = `${editing ? 'Edit' : 'Add'} ${{ users: 'User', units: 'Unit', 'unit-types': 'Unit Type', residents: 'Resident' }[section]}`
  const currentUsername = (localStorage.getItem('pms_username') || '').trim().toLowerCase()
  const initialUsername = initial && 'username' in initial ? initial.username.trim().toLowerCase() : ''
  const isSuperAdmin = initialUsername === 'superadmin'
  const usernameLocked = section === 'users' && editing && (isSuperAdmin || (!!currentUsername && initialUsername === currentUsername))
  useEffect(() => { if (section === 'units') unitTypesApi.options().then(setUnitTypes).catch(() => setUnitTypes([])) }, [section])
  useEffect(() => {
    if (section !== 'residents') return
    const timer = setTimeout(() => unitsApi.options(values.unitNameSearch || '').then(setUnitOptions).catch(() => setUnitOptions([])), 250)
    return () => clearTimeout(timer)
  }, [section, values.unitNameSearch])
  const change = (key: string, value: string) => setValues(v => ({ ...v, [key]: value }))
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      if (section === 'users') {
        const body: any = { firstName: values.firstName, lastName: values.lastName }
        if (!usernameLocked) body.username = values.username
        if (!editing && !values.password) throw new Error('Password is required for a new user.')
        if (values.password && values.password.length < 12) throw new Error('Password must be at least 12 characters long.')
        if (values.password) body.password = values.password
        if (editing) await usersApi.update((initial as AdminUser).id, body); else await usersApi.create({ ...body, username: values.username })
      } else if (section === 'unit-types') {
        const body = { name: values.name }
        if (editing) await unitTypesApi.update((initial as UnitType).id, body); else await unitTypesApi.create(body)
      } else if (section === 'units') {
        const body = { name: values.name, unitTypeId: Number(values.unitTypeId) }
        if (!body.unitTypeId) throw new Error('Please select a unit type.')
        if (editing) await unitsApi.update((initial as Unit).id, body); else await unitsApi.create(body)
      } else {
        const body: any = { firstName: values.firstName, lastName: values.lastName, contactNo: values.contactNo, email: values.email, unitId: values.unitId ? Number(values.unitId) : null }
        if (editing) await residentsApi.update((initial as Resident).id, body); else await residentsApi.create(body)
      }
      onSaved()
    } catch (e) { setError(e instanceof Error && !('response' in e) ? e.message : errorMessage(e)) }
    finally { setBusy(false) }
  }
  const input = (key: string, label: string, type = 'text', required = true) => <label>{label}<input type={type} value={values[key]} onChange={e => change(key, e.target.value)} required={required} placeholder={`Enter ${label.toLowerCase()}`}/></label>
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}><div className="modal"><div className="modal-header"><div><span className="eyebrow">{editing ? 'UPDATE RECORD' : 'NEW RECORD'}</span><h2>{title}</h2></div><button className="icon-btn" onClick={onClose}><X size={19}/></button></div><form onSubmit={submit} className="form-stack" noValidate>
    {section === 'users' && <><div className="form-grid">{input('firstName', 'First name')}{input('lastName', 'Last name')}</div><label>Username<input value={values.username} onChange={e => change('username', e.target.value)} required placeholder="Enter username" disabled={usernameLocked}/>{usernameLocked && <small className="field-hint">{isSuperAdmin ? 'The superadmin username cannot be changed.' : 'You cannot change your own username while logged in.'}</small>}</label><label>{editing ? 'New password (leave blank to keep current)' : 'Password'}<input type="password" value={values.password} onChange={e => change('password', e.target.value)} required={!editing} minLength={12} placeholder="Enter password"/><small className="field-hint">Minimum 12 characters</small></label></>}
    {section === 'unit-types' && input('name', 'Name')}
    {section === 'units' && <>{input('name', 'Unit name')}<label>Unit type<select value={values.unitTypeId} onChange={e => change('unitTypeId', e.target.value)} required><option value="">Select a unit type</option>{unitTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label></>}
    {section === 'residents' && <><div className="form-grid">{input('firstName', 'First name')}{input('lastName', 'Last name')}</div>{input('contactNo', 'Contact number', 'tel')}{input('email', 'Email', 'email')}<label>Unit <span className="optional">Optional</span><input value={values.unitNameSearch ?? ''} onChange={e => { change('unitNameSearch', e.target.value); change('unitId', '') }} placeholder="Type to search units…"/><select value={values.unitId} onChange={e => change('unitId', e.target.value)}><option value="">No unit assigned</option>{unitOptions.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label></>}
    {error && <div className="alert error">{error}</div>}<div className="modal-actions"><button type="button" className="btn secondary" onClick={onClose}>Cancel</button><button className="btn primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : `Create ${title.replace('Add ', '')}`}</button></div>
  </form></div></div>
}

export default function App() {
  return <Routes>
    <Route path="/login" element={localStorage.getItem('pms_token') ? <Navigate to="/" replace/> : <Login/>}/>
    <Route path="/" element={<Protected><Shell><Overview/></Shell></Protected>}/>
    {sectionNav.map(n => <Route key={n.key} path={`/${n.key}`} element={<Protected><Shell><Dashboard section={n.key}/></Shell></Protected>}/>)}
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>
}
