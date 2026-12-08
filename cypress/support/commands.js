// Data uji terkontrol (didokumentasikan di PRELAB.md)
export const USER_A = { name: 'Runner Satu', email: 'runner1@test.com', password: 'password123' }
export const USER_B = { name: 'Runner Dua', email: 'runner2@test.com', password: 'password456' }

// Buka aplikasi dengan localStorage yang sudah diisi (state awal terkontrol).
// Cypress otomatis mengosongkan localStorage antar test, jadi tiap test mulai bersih.
Cypress.Commands.add('openApp', ({ users = [], runs = [], session = null } = {}) => {
  cy.visit('/', {
    onBeforeLoad(win) {
      win.localStorage.setItem('runtrack_users', JSON.stringify(users))
      win.localStorage.setItem('runtrack_runs', JSON.stringify(runs))
      if (session) win.localStorage.setItem('runtrack_session', JSON.stringify({ email: session }))
    },
  })
})

// Login lewat UI
Cypress.Commands.add('loginUI', (email, password) => {
  cy.get('#loginEmail').clear().type(email)
  cy.get('#loginPassword').clear().type(password)
  cy.get('#loginForm button[type=submit]').click()
})

// Pembuat data run
export const makeRun = (i, email, date, distance, duration, note = '', companions = []) => ({
  id: `run-${i}`, email, date, distance, duration, note, companions,
  createdAt: new Date().toISOString(),
})
