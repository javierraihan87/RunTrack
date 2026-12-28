/// <reference types="cypress" />
// =====================================================================
// TC-RT-001 - Autentikasi RunTrack (Register, Login, Forgot Password)
// Business rule: password min 8, email valid, email tidak boleh ganda.
// =====================================================================
import { USER_A } from '../support/commands'

describe('TC-RT-001 - Autentikasi', () => {
  beforeEach(() => {
    cy.openApp()
  })

  it('1. Register: pengguna baru berhasil membuat akun lalu diarahkan ke Login', () => {
    cy.get('.tab[data-auth=register]').click()
    cy.get('#regName').type(USER_A.name)
    cy.get('#regEmail').type(USER_A.email)
    cy.get('#regPassword').type(USER_A.password)
    cy.get('#registerForm button[type=submit]').click()

    cy.get('#registerMsg').should('contain.text', 'Akun berhasil dibuat')
    cy.get('#loginForm').should('be.visible') // otomatis pindah ke tab Login
    cy.screenshot('TC-RT-001-1-register-sukses')
  })

  it('2. Register: password 7 karakter ditolak dan akun tidak tersimpan', () => {
    cy.get('.tab[data-auth=register]').click()
    cy.get('#regName').type('Pendek')
    cy.get('#regEmail').type('pendek@test.com')
    cy.get('#regPassword').type('1234567') // 7 karakter
    cy.get('#registerForm button[type=submit]').click()

    cy.get('#registerMsg').should('contain.text', 'Password minimal 8 karakter') // pesan dari handler JS
    cy.get('#registerForm').should('be.visible')
    cy.window().then(win => {
      expect(JSON.parse(win.localStorage.getItem('runtrack_users'))).to.have.length(0)
    })
    cy.screenshot('TC-RT-001-2-password-pendek')
  })

  it('3. Register: email yang sudah terdaftar ditolak', () => {
    cy.openApp({ users: [USER_A] })
    cy.get('.tab[data-auth=register]').click()
    cy.get('#regName').type('Duplikat')
    cy.get('#regEmail').type(USER_A.email)
    cy.get('#regPassword').type('passwordlain1')
    cy.get('#registerForm button[type=submit]').click()

    cy.get('#registerMsg').should('contain.text', 'Email sudah terdaftar')
    cy.window().then(win => {
      expect(JSON.parse(win.localStorage.getItem('runtrack_users'))).to.have.length(1)
    })
    cy.screenshot('TC-RT-001-3-email-duplikat')
  })

  it('4. Login: kredensial benar masuk ke dashboard', () => {
    cy.openApp({ users: [USER_A] })
    cy.loginUI(USER_A.email, USER_A.password)

    cy.get('#appView').should('be.visible')
    cy.get('#authView').should('not.be.visible')
    cy.get('#runnerName').should('have.text', USER_A.name)
    cy.get('#welcomeUser').should('have.text', USER_A.email)
    cy.screenshot('TC-RT-001-4-login-sukses')
  })

  it('5. Login: password salah menampilkan pesan error dan tetap di halaman Login', () => {
    cy.openApp({ users: [USER_A] })
    cy.loginUI(USER_A.email, 'salahsalah')

    cy.get('#loginMsg').should('contain.text', 'Email atau password salah')
    cy.get('#appView').should('not.be.visible')
    cy.screenshot('TC-RT-001-5-login-gagal')
  })

  it('6. Forgot Password: email terdaftar menerima konfirmasi simulasi reset', () => {
    cy.openApp({ users: [USER_A] })
    cy.get('.tab[data-auth=forgot]').click()
    cy.get('#forgotEmail').type(USER_A.email)
    cy.get('#forgotForm button[type=submit]').click()

    cy.get('#forgotMsg').should('contain.text', 'Link reset password simulasi')
    cy.screenshot('TC-RT-001-6-forgot-sukses')
  })

  it('7. Logout: sesi berakhir dan kembali ke halaman Login', () => {
    cy.openApp({ users: [USER_A], session: USER_A.email })
    cy.get('#appView').should('be.visible')
    cy.get('#logoutBtn').click()

    cy.get('#authView').should('be.visible')
    cy.get('#appView').should('not.be.visible')
  })
})
