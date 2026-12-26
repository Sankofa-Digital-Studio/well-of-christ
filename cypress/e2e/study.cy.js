describe('Study navigation',()=>{
 it('keeps future studies separate',()=>{
  cy.visit('/')
  cy.get('.season select').select('2027')
  cy.get('.horizon').should('contain','Let it rain').and('contain','no published weeks')
  cy.get('.heroCopy button').click()
  cy.get('.heroActions .action').click()
  cy.get('#ref').should('have.value','Isaiah 42:16')
 })
 it('opens a recorded week from the map',()=>{
  cy.visit('/#map')
  cy.contains('.segments button','2D').click()
  cy.get('.point[aria-label^="Week 8,"]').click()
  cy.get('.openStudy[data-week]').click()
  cy.get('#weekSelect').should('have.value','finding-rest')
 })
})
