import {
  Fee,
  FeeStatusEnum,
  FeeTypeEnum,
  Mpbs,
} from "@haapi-3d601c85/typescript-client";
import {student1Mock} from "../fixtures/api_mocks/students-mocks";

// Simule POST /mpbs/verifications/retry (hei-admin-api, commit 55d3db0) :
// mode cible avec mpbs_ids, seuls les PENDING/FAILED avec un psp_id sont envoyes.

const mpbsOf = (id: string, status: Mpbs["status"], pspId?: string): Mpbs => ({
  id,
  status,
  psp_id: pspId,
  psp_type: "ORANGE_MONEY",
  amount: 50000,
  student_id: student1Mock.id,
  creation_datetime: new Date("2026-12-01"),
});

const feeOf = (id: string, status: FeeStatusEnum, mpbs: Mpbs[]): Fee => ({
  id,
  student_id: student1Mock.id,
  status,
  type: FeeTypeEnum.TUITION,
  total_amount: 50000,
  remaining_amount: 50000,
  comment: "Écolage",
  creation_datetime: new Date("2026-11-01"),
  due_datetime: new Date("2026-12-01"),
  mpbs,
});

const feesWithRetryableMpbs: Fee[] = [
  feeOf("fee_pending", FeeStatusEnum.PENDING, [
    mpbsOf("mpbs_pending", "PENDING", "MP261201.0001.A00001"),
  ]),
  feeOf("fee_late", FeeStatusEnum.LATE, [
    mpbsOf("mpbs_failed", "FAILED", "MP261201.0002.A00002"),
  ]),
  feeOf("fee_paid", FeeStatusEnum.PAID, [
    mpbsOf("mpbs_success", "SUCCESS", "MP261201.0003.A00003"),
  ]),
  feeOf("fee_without_reference", FeeStatusEnum.UNPAID, [
    mpbsOf("mpbs_without_reference", "PENDING"),
    mpbsOf("mpbs_blank_reference", "FAILED", "  "),
  ]),
];

const feesWithoutRetryableMpbs: Fee[] = [
  feeOf("fee_paid", FeeStatusEnum.PAID, [
    mpbsOf("mpbs_success", "SUCCESS", "MP261201.0003.A00003"),
  ]),
  feeOf("fee_unpaid", FeeStatusEnum.UNPAID, []),
];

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
      outcome: "STILL_VERIFYING",
      previous_status: "PENDING",
      new_status: "PENDING",
    },
    {
      mpbs_id: "mpbs_failed",
      outcome: "VERIFIED",
      previous_status: "FAILED",
      new_status: "SUCCESS",
      fee_status: "PAID",
    },
  ],
};

const RETRY_BUTTON = "retry-mpbs-verification-button";
const RETRY_REPORT = "retry-mpbs-report";

const mockStudentFees = (fees: Fee[]) =>
  cy
    .intercept("GET", `**/students/${student1Mock.id}/fees?*`, fees)
    .as("getStudentFees");

const openProfile = () => {
  cy.visit(`/students/${student1Mock.id}/show`);
  cy.getByTestid(RETRY_BUTTON).should("be.visible");
};

describe("Manager retries the PSP verification of a student's mobile payments", () => {
  beforeEach(() => {
    cy.intercept("GET", `/students/${student1Mock.id}`, student1Mock);
    cy.intercept("GET", `/students/${student1Mock.id}/level`, "L1");
    cy.intercept("GET", `**/students/${student1Mock.id}/badge`, {
      statusCode: 404,
      body: {},
    });
    cy.mockLogin({role: "MANAGER"});
  });

  it("retries only the PENDING and FAILED payments carrying a transaction reference", () => {
    mockStudentFees(feesWithRetryableMpbs);
    cy.intercept("POST", "**/mpbs/verifications/retry", retryResult).as(
      "retryMpbsVerifications"
    );

    openProfile();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.wait("@getStudentFees");

    cy.contains("Relancer la vérification des paiements mobiles");
    cy.contains(
      "2 paiement(s) mobile(s) en attente ou en échec vont être revérifiés"
    );
    cy.getByTestid("retry-mpbs-list").within(() => {
      cy.contains("MP261201.0001.A00001");
      cy.contains("MP261201.0002.A00002");
      cy.contains("Vérification en cours");
      cy.contains("Paiement échoué");
      cy.contains("MP261201.0003.A00003").should("not.exist");
    });
    cy.get(".ra-confirm").click();

    cy.wait("@retryMpbsVerifications").then(({request}) => {
      expect(request.body).to.deep.equal({
        mpbs_ids: ["mpbs_pending", "mpbs_failed"],
      });
      expect(request.body).not.to.have.property("max_count");
    });
    cy.contains(
      "2 paiement(s) revérifié(s) : 1 confirmé(s), 1 toujours en attente."
    );
    cy.getByTestid(RETRY_REPORT).should("not.exist");
  });

  it("tells there is nothing to retry and does not call the API", () => {
    mockStudentFees(feesWithoutRetryableMpbs);
    cy.intercept("POST", "**/mpbs/verifications/retry", cy.spy().as("retry"));

    openProfile();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.wait("@getStudentFees");

    cy.contains("Aucun paiement mobile en attente ou en échec à revérifier.");
    cy.contains("Relancer la vérification des paiements mobiles").should(
      "not.exist"
    );
    cy.get("@retry").should("not.have.been.called");
  });

  it("does not call the API when the manager cancels", () => {
    mockStudentFees(feesWithRetryableMpbs);
    cy.intercept("POST", "**/mpbs/verifications/retry", cy.spy().as("retry"));

    openProfile();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.contains("button", "Annuler").click();

    cy.contains("Relancer la vérification des paiements mobiles").should(
      "not.exist"
    );
    cy.get("@retry").should("not.have.been.called");
  });

  it("reports the payments the PSP does not know or that errored", () => {
    mockStudentFees(feesWithRetryableMpbs);
    cy.intercept("POST", "**/mpbs/verifications/retry", {
      retried: 2,
      verified: 0,
      still_verifying: 0,
      failed_in_psp: 0,
      reference_not_found_in_psp: 1,
      errored: 1,
      items: [
        {mpbs_id: "mpbs_pending", outcome: "REFERENCE_NOT_FOUND_IN_PSP"},
        {mpbs_id: "mpbs_failed", outcome: "ERROR", message: "Vola down"},
      ],
    }).as("retryMpbsVerifications");

    openProfile();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.get(".ra-confirm").click();

    cy.wait("@retryMpbsVerifications");
    cy.contains(
      "2 paiement(s) revérifié(s) : 1 référence(s) introuvable(s), 1 en erreur."
    );
    cy.getByTestid(RETRY_REPORT).within(() => {
      cy.contains(
        "MP261201.0001.A00001 · Référence introuvable chez l'opérateur"
      );
      cy.contains("MP261201.0002.A00002 · Erreur de vérification");
      cy.contains("Vola down");
      cy.contains("button", "Fermer").click();
    });
    cy.getByTestid(RETRY_REPORT).should("not.exist");
  });

  it("shows the message of the API when it rejects the retry", () => {
    mockStudentFees(feesWithRetryableMpbs);
    cy.intercept("POST", "**/mpbs/verifications/retry", {
      statusCode: 400,
      body: {
        type: "400 BAD_REQUEST",
        message:
          "Mpbs #mpbs_pending is SUCCESS, only PENDING or FAILED are retryable",
      },
    }).as("retryMpbsVerifications");

    openProfile();
    cy.getByTestid(RETRY_BUTTON).click();
    cy.get(".ra-confirm").click();

    cy.wait("@retryMpbsVerifications");
    cy.contains(
      "Mpbs #mpbs_pending is SUCCESS, only PENDING or FAILED are retryable"
    );
  });
});
