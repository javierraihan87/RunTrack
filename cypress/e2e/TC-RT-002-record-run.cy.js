/// <reference types="cypress" />
// =====================================================================
// TC-RT-002 - Record Run & Dashboard
// Business rule: jarak dan durasi > 0; pace = durasi / jarak otomatis.
// =====================================================================
import { USER_A } from '../support/commands'

describe('TC-RT-002 - Catat Lari', () => {
  beforeEach(() => {
    cy.openApp({ users: [USER_A], session: USER_A.email })
  })

  it('1. Dashboard kosong: statistik awal bernilai nol', () => {
    cy.get('#totalRuns').should('have.text', '0')
    cy.get('#totalDistance').should('have.text', '0.00 km')
    cy.get('#totalDuration').should('have.text', '0 mnt')
    cy.get('#runList').should('contain.text', 'Belum ada aktivitas')
  })

  it('2. Pace dihitung otomatis: 5 km dalam 32 menit = 6:24', () => {
    cy.get('#openRunBtn').click()
    cy.get('#runModal').should('be.visible')
    cy.get('#runDistance').type('5')
    cy.get('#runDuration').type('32')
    cy.get('#pacePreview').should('have.text', '6:24')
  })

  it('3. Simpan aktivitas valid: muncul di riwayat dan statistik ikut diperbarui', () => {
    cy.get('#openRunBtn').click()
    cy.get('#runDate').type('2026-10-10')
    cy.get('#runDistance').type('5')
    cy.get('#runDuration').type('32')
    cy.get('#runNote').type('Easy run pagi')
    cy.get('#runCompanions').type('Andi, Budi, Andi') // nama duplikat harus dibuang
    cy.get('#runForm button[type=submit]').click()

    cy.get('#runModal').should('not.be.visible')
    cy.get('.run-item').should('have.length', 1)
    cy.get('.run-item').should('contain.text', '2026-10-10')
      .and('contain.text', '5.00 km')
      .and('contain.text', '32 mnt')
      .and('contain.text', '6:24')
      .and('contain.text', 'Easy run pagi')
      .and('contain.text', 'Andi, Budi')
    cy.get('#totalRuns').should('have.text', '1')
    cy.get('#totalDistance').should('have.text', '5.00 km')
    cy.get('#totalDuration').should('have.text', '32 mnt')
    cy.get('#avgPace').should('have.text', '6:24 /km')
    cy.screenshot('TC-RT-002-3-simpan-run')
  })

  it('4. Jarak 0 ditolak: tidak ada aktivitas tersimpan', () => {
    cy.get('#openRunBtn').click()
    cy.get('#runDistance').type('0')
    cy.get('#runDuration').type('30')
    cy.get('#runForm button[type=submit]').click()

    cy.get('#runDistance:invalid').should('exist')
    cy.get('#runModal').should('be.visible')
    cy.window().then(win => {
      expect(JSON.parse(win.localStorage.getItem('runtrack_runs') || '[]')).to.have.length(0)
    })
    cy.screenshot('TC-RT-002-4-jarak-nol')
  })

  it('5. Durasi 0 ditolak: tidak ada aktivitas tersimpan', () => {
    cy.get('#openRunBtn').click()
    cy.get('#runDistance').type('5')
    cy.get('#runDuration').type('0')
    cy.get('#runForm button[type=submit]').click()

    cy.get('#runDuration:invalid').should('exist')
    cy.window().then(win => {
      expect(JSON.parse(win.localStorage.getItem('runtrack_runs') || '[]')).to.have.length(0)
    })
  })
})
