import {feesMock} from "../fixtures/api_mocks/fees-mocks";
import {
  retakeExamSession1Mock,
  retakeExamSessionsMock,
  studentNotRegisteredRetakeExamMock,
} from "../fixtures/api_mocks/retake-exams-mocks";
import {student1Mock} from "../fixtures/api_mocks/students-mocks";
import {answerUnmockedApi, setupDocMocks, shoot, shootHere} from "./helpers";

describe("Taches — etudiant", () => {
  beforeEach(() => {
    answerUnmockedApi();
    cy.mockLogin({role: "STUDENT"});
    setupDocMocks();
  });

  it("payer un frais", () => {
    const dir = "paiement-frais";
    cy.intercept({method: "GET", url: "**/fees?*"}, feesMock as never);

    shoot(`/students/${student1Mock.id}/fees`, `${dir}/01-mes-frais`);
    // les actions de liste vivent derriere le bouton ACTIONS
    cy.getByTestid("menu-list-action").click();
    shootHere(`${dir}/02-menu-actions`);
    cy.contains("Payer mon écolage").click({force: true});
    shootHere(`${dir}/03-fenetre-paiement`);
    cy.get("#psp_id").type("MP260412.1534.A77301");
    shootHere(`${dir}/04-reference-saisie`);
  });

  it("s'inscrire a un rattrapage", () => {
    const dir = "rattrapage";
    cy.intercept(
      {method: "GET", url: "**/retake_exam_sessions?*"},
      retakeExamSessionsMock as never
    );
    cy.intercept(
      {
        method: "GET",
        url: `**/retake_exam_sessions/${retakeExamSession1Mock.id}`,
      },
      retakeExamSession1Mock as never
    );
    cy.intercept({method: "GET", url: "**/retake_exams?*"}, [
      studentNotRegisteredRetakeExamMock,
    ] as never);

    shoot("/retake-exams", `${dir}/01-sessions`);
    shoot(
      `/retakeExams/${retakeExamSession1Mock.id}/show`,
      `${dir}/02-liste-rattrapages`
    );
    cy.contains("button", "S'inscrire").click({force: true});
    shootHere(`${dir}/03-confirmation`);
  });

  it("deposer une reclamation", () => {
    const dir = "reclamation";
    shoot("/student-complaints", `${dir}/01-mes-reclamations`);
    cy.getByTestid("create-complaint").click();
    shootHere(`${dir}/02-formulaire-vide`);
    cy.get("#title").type("Note manquante en Prog 3");
    cy.get("#description").type(
      "Ma note de l'examen du 3 decembre n'apparait pas dans mon releve."
    );
    shootHere(`${dir}/03-formulaire-rempli`);
  });
});
