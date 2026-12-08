/// <reference types="cypress" />
// =====================================================================
// TC-RT-004 - Search, Filter, dan Isolasi Data Pengguna
// Business rules: filter hanya memengaruhi tampilan (data tidak dihapus);
// pengguna hanya melihat aktivitas miliknya sendiri.
// =====================================================================
import { USER_A, USER_B, makeRun } from '../support/commands'

const RUNS = [
  makeRun(1, USER_A.email, '2026-10-01', 3,  20, 'Recovery run', []),            // < 5 km
  makeRun(2, USER_A.email, '2026-10-05', 7,  45, 'Tempo sore', ['Budi']),        // 5-10 km
  makeRun(3, USER_A.email, '2026-10-09', 12, 80, 'Long run Minggu', ['Andi']),   // > 10 km
  makeRun(4, USER_B.email, '2026-10-09', 8,  50, 'Rahasia runner dua', []),      // milik user lain
]

describe('TC-RT-004 - Search, Filter, dan Isolasi Data', () => {
  beforeEach(() => {
    cy.openApp({ users: [USER_A, USER_B], runs: RUNS, session: USER_A.email })
  })

  it('1. Pengguna hanya melihat aktivitas miliknya sendiri', () => {
    cy.get('.run-item').should('have.length', 3)
    cy.get('#runList').should('not.contain.text', 'Rahasia runner dua')
    cy.get('#totalRuns').should('have.text', '3')
  })

  it('2. Search catatan: hanya yang cocok yang tampil', () => {
    cy.get('#searchInput').type('tempo')
    cy.get('.run-item').should('have.length', 1).and('contain.text', 'Tempo sore')
    cy.screenshot('TC-RT-004-2-search-catatan')
  })

  it('3. Search nama teman lari', () => {
    cy.get('#searchInput').type('andi')
    cy.get('.run-item').should('have.length', 1).and('contain.text', 'Long run Minggu')
  })

  it('4. Filter jarak: tiap kategori menampilkan rentang yang benar', () => {
    cy.get('#distanceFilter').select('short')
    cy.get('.run-item').should('have.length', 1).and('contain.text', 'Recovery run')

    cy.get('#distanceFilter').select('medium')
    cy.get('.run-item').should('have.length', 1).and('contain.text', 'Tempo sore')

    cy.get('#distanceFilter').select('long')
    cy.get('.run-item').should('have.length', 1).and('contain.text', 'Long run Minggu')

    cy.get('#distanceFilter').select('all')
    cy.get('.run-item').should('have.length', 3)
    cy.screenshot('TC-RT-004-4-filter-jarak')
  })

  it('5. Filter tanggal: hanya aktivitas pada tanggal tersebut', () => {
    cy.get('#dateFilter').type('2026-10-05')
    cy.get('.run-item').should('have.length', 1).and('contain.text', 'Tempo sore')
  })

  it('6. Search tanpa hasil menampilkan pesan kosong, dan data tidak terhapus', () => {
    cy.get('#searchInput').type('zzz-tidak-ada')
    cy.get('#runList').should('contain.text', 'Belum ada aktivitas yang sesuai filter')

    cy.window().then(win => {
      expect(JSON.parse(win.localStorage.getItem('runtrack_runs'))).to.have.length(4)
    })
    cy.get('#searchInput').clear()
    cy.get('.run-item').should('have.length', 3)
  })
})
