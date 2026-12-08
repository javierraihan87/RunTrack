/// <reference types="cypress" />
// =====================================================================
// TC-RT-003 - Edit & Delete Run (CRUD)
// Business rule: aktivitas dihapus hanya setelah konfirmasi.
// =====================================================================
import { USER_A, makeRun } from '../support/commands'

const RUN = makeRun(1, USER_A.email, '2026-10-10', 5, 30, 'Easy run pagi', ['Andi'])

describe('TC-RT-003 - Edit dan Hapus Aktivitas', () => {
  beforeEach(() => {
    cy.openApp({ users: [USER_A], runs: [RUN], session: USER_A.email })
  })

  it('1. Edit: form terisi data lama, perubahan durasi memperbarui pace dan statistik', () => {
    cy.get('.run-item').should('have.length', 1)
    cy.get('.run-item .small').contains('Edit').click()

    cy.get('#modalTitle').should('have.text', 'Edit Aktivitas')
    cy.get('#runDistance').should('have.value', '5')
    cy.get('#runDuration').should('have.value', '30')
    cy.get('#runNote').should('have.value', 'Easy run pagi')

    cy.get('#runDuration').clear().type('40')
    cy.get('#runForm button[type=submit]').click()

    cy.get('.run-item').should('have.length', 1) // edit tidak menambah data
    cy.get('.run-item').should('contain.text', '40 mnt').and('contain.text', '8:00')
    cy.get('#totalDuration').should('have.text', '40 mnt')
    cy.screenshot('TC-RT-003-1-edit-sukses')
  })

  it('2. Hapus dibatalkan: aktivitas tetap ada', () => {
    cy.on('window:confirm', msg => {
      expect(msg).to.equal('Hapus aktivitas ini?')
      return false // pengguna menekan Cancel
    })
    cy.get('.run-item .danger').click()

    cy.get('.run-item').should('have.length', 1)
    cy.get('#totalRuns').should('have.text', '1')
  })

  it('3. Hapus dikonfirmasi: aktivitas hilang dan statistik kembali nol', () => {
    cy.on('window:confirm', () => true) // pengguna menekan OK
    cy.get('.run-item .danger').click()

    cy.get('.run-item').should('not.exist')
    cy.get('#runList').should('contain.text', 'Belum ada aktivitas')
    cy.get('#totalRuns').should('have.text', '0')
    cy.screenshot('TC-RT-003-3-hapus-sukses')
  })
})
