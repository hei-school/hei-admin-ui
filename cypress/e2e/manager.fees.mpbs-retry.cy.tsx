import {feesMpbsMock} from "../fixtures/api_mocks/fees-mocks";
import {advancedStats} from "../fixtures/api_mocks/fees-stats";

// Simule POST /mpbs/verifications/retry (hei-admin-api) : sans mpbs_ids, le
// back revérifie lui-meme les paiements PENDING/FAILED, au plus max_count.

const retryResult = {
  retried: 2,
  verified: 1,
  still_verifying: 1,
  failed_in_psp: 0,
  reference_not_found_in_psp: 0,
  errored: 0,
  items: [
    {
      mpbs_id: "mpbs_pending",
      psp_id: "MP261201.0001.A00001",
      outcome: "STILL_VERIFYING",
      previous_status: "PENDING",
      new_status: "PENDING",
    },
    {
      mpbs_id: "mpbs_failed",
      psp_id: "MP261201.0002.A00002",
      outcome: "VERIFIED",
      previous_status: "FAILED",
      new_status: "SUCCESS",
      fee_status: "PAID",
    },
  ],
};

const RETRY_BUTTON = "retry-mpbs-verification-button";
const RETRY_REPORT = "retry-mpbs-report";

const openTransactions = () => {
  cy.get(`[href="/transactions"]`).click();
  cy.contains("Vérifier les transactions");
  cy.getByTestid(RETRY_BUTTON).should("be.visible");
};

describe("Manager retries the PSP verification of mobile payments", () => {
  beforeEach(() => {
    cy.intercept("GET", `/fees?*`, {data: feesMpbsMock, statistics: {}});
    cy.intercept("GET", `/fees/advanced-stats?month_from=*`, advancedStats);
    cy.mockLogin({role: "MANAGER"});
    cy.getByTestid("fees-menu").click();
  });

  it("retries the pending and failed payments from the transactions list", () => {
    cy.intercept("POST", "**/mpbs/verifications/retry", retryResult).as(
      "retryMpbsVerifications"
    );

    openTransactions();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.contains("Relancer la vérification des paiements mobiles");
    cy.contains("(50 au maximum)");
    cy.get(".ra-confirm").click();

    cy.wait("@retryMpbsVerifications").then(({request}) => {
      expect(request.body).to.deep.equal({max_count: 50});
    });
    cy.contains(
      "2 paiement(s) revérifié(s) : 1 confirmé(s), 1 toujours en attente."
    );
    cy.getByTestid(RETRY_REPORT).should("not.exist");
  });

  it("tells the manager when there is no payment to retry", () => {
    cy.intercept("POST", "**/mpbs/verifications/retry", {
      retried: 0,
      verified: 0,
      still_verifying: 0,
      failed_in_psp: 0,
      reference_not_found_in_psp: 0,
      errored: 0,
      items: [],
    }).as("retryMpbsVerifications");

    openTransactions();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.get(".ra-confirm").click();

    cy.wait("@retryMpbsVerifications");
    cy.contains("Aucun paiement en attente à revérifier.");
    cy.getByTestid(RETRY_REPORT).should("not.exist");
  });

  it("invites the manager to retry again when the limit is reached", () => {
    const items = Array.from({length: 50}, (_, i) => ({
      mpbs_id: `mpbs_${i}`,
      psp_id: `MP261201.0001.A${String(i).padStart(5, "0")}`,
      outcome: "VERIFIED",
      previous_status: "FAILED",
      new_status: "SUCCESS",
      fee_status: "PAID",
    }));
    cy.intercept("POST", "**/mpbs/verifications/retry", {
      retried: 50,
      verified: 50,
      still_verifying: 0,
      failed_in_psp: 0,
      reference_not_found_in_psp: 0,
      errored: 0,
      items,
    }).as("retryMpbsVerifications");

    openTransactions();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.get(".ra-confirm").click();

    cy.wait("@retryMpbsVerifications");
    cy.contains(
      "50 paiement(s) revérifié(s) : 50 confirmé(s). D'autres paiements peuvent rester à revérifier : relancez la vérification."
    );
  });

  it("does not call the API when the manager cancels", () => {
    cy.intercept("POST", "**/mpbs/verifications/retry", cy.spy().as("retry"));

    openTransactions();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.contains("button", "Annuler").click();

    cy.contains("Relancer la vérification des paiements mobiles").should(
      "not.exist"
    );
    cy.get("@retry").should("not.have.been.called");
  });

  it("reports the payments the PSP does not know or that errored", () => {
    cy.intercept("POST", "**/mpbs/verifications/retry", {
      retried: 2,
      verified: 0,
      still_verifying: 0,
      failed_in_psp: 0,
      reference_not_found_in_psp: 1,
      errored: 1,
      items: [
        {
          mpbs_id: "mpbs_pending",
          psp_id: "MP261201.0001.A00001",
          student: {ref: "STD21001"},
          outcome: "REFERENCE_NOT_FOUND_IN_PSP",
        },
        {
          mpbs_id: "mpbs_failed",
          psp_id: "MP261201.0002.A00002",
          student: {ref: "STD21002"},
          outcome: "ERROR",
          message: "Vola down",
        },
      ],
    }).as("retryMpbsVerifications");

    openTransactions();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.get(".ra-confirm").click();

    cy.wait("@retryMpbsVerifications");
    cy.contains(
      "2 paiement(s) revérifié(s) : 1 référence(s) introuvable(s), 1 en erreur."
    );
    cy.getByTestid(RETRY_REPORT).within(() => {
      cy.contains(
        "STD21001 · MP261201.0001.A00001 · Référence introuvable chez l'opérateur"
      );
      cy.contains("STD21002 · MP261201.0002.A00002 · Erreur de vérification");
      cy.contains("Vola down");
      cy.contains("button", "Fermer").click();
    });
    cy.getByTestid(RETRY_REPORT).should("not.exist");
  });

  it("disables the button while the PSP is being asked", () => {
    cy.intercept("POST", "**/mpbs/verifications/retry", {
      delay: 1000,
      body: retryResult,
    }).as("retryMpbsVerifications");

    openTransactions();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.get(".ra-confirm").click();

    cy.getByTestid(RETRY_BUTTON)
      .should("be.disabled")
      .and("contain", "Vérification...");
    cy.wait("@retryMpbsVerifications");
    cy.getByTestid(RETRY_BUTTON)
      .should("not.be.disabled")
      .and("contain", "Revérifier les paiements");
  });

  it("reloads the transactions once payments were retried", () => {
    cy.intercept("POST", "**/mpbs/verifications/retry", retryResult).as(
      "retryMpbsVerifications"
    );

    openTransactions();
    cy.intercept("GET", `/fees?*`, {data: feesMpbsMock, statistics: {}}).as(
      "reloadFees"
    );
    cy.getByTestid(RETRY_BUTTON).click();
    cy.get(".ra-confirm").click();

    cy.wait("@retryMpbsVerifications");
    cy.wait("@reloadFees");
  });

  it("does not reload the transactions when nothing was retried", () => {
    cy.intercept("POST", "**/mpbs/verifications/retry", {
      retried: 0,
      items: [],
    }).as("retryMpbsVerifications");

    openTransactions();
    cy.intercept("GET", `/fees?*`, cy.spy().as("reloadFees"));
    cy.getByTestid(RETRY_BUTTON).click();
    cy.get(".ra-confirm").click();

    cy.wait("@retryMpbsVerifications");
    cy.contains("Aucun paiement en attente à revérifier.");
    cy.get("@reloadFees").should("not.have.been.called");
  });

  it("shows a generic message when the API fails without one", () => {
    cy.intercept("POST", "**/mpbs/verifications/retry", {
      statusCode: 500,
      body: {},
    }).as("retryMpbsVerifications");

    openTransactions();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.get(".ra-confirm").click();

    cy.wait("@retryMpbsVerifications");
    cy.contains("La vérification des paiements mobiles a échoué.");
    cy.getByTestid(RETRY_REPORT).should("not.exist");
  });

  it("shows the message of the API when it rejects the retry", () => {
    cy.intercept("POST", "**/mpbs/verifications/retry", {
      statusCode: 400,
      body: {
        type: "400 BAD_REQUEST",
        message: "max_count must be positive but was 0",
      },
    }).as("retryMpbsVerifications");

    openTransactions();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.get(".ra-confirm").click();

    cy.wait("@retryMpbsVerifications");
    cy.contains("max_count must be positive but was 0");
  });
});
