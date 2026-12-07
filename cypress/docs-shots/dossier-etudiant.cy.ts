import {commentMocks} from "../fixtures/api_mocks/comment-mocks";
import {studentAttendanceMock} from "../fixtures/api_mocks/coverage-absences-mocks";
import {studentCreditMock} from "../fixtures/api_mocks/credit-payments-mocks";
import {feesMock} from "../fixtures/api_mocks/fees-mocks";
import {courseResultsMock} from "../fixtures/api_mocks/grades-mocks";
import {studentGroupFlowsMock} from "../fixtures/api_mocks/groups-mocks";
import {lettersMocks} from "../fixtures/api_mocks/letters-mocks";
import {student1Mock} from "../fixtures/api_mocks/students-mocks";
import {answerUnmockedApi, setupDocMocks, shoot, shootTab} from "./helpers";

/** Le dossier d'un etudiant, vu par un manager : un onglet par volet. */
describe("Dossier etudiant", () => {
  it("parcourt les onglets du dossier", () => {
    answerUnmockedApi();
    cy.mockLogin({role: "MANAGER"});
    setupDocMocks();

    const one = (pattern: string, body: unknown) =>
      cy.intercept({method: "GET", url: pattern}, body as never);

    one(`**/students/${student1Mock.id}`, student1Mock);
    one("**/comments?*", commentMocks);
    one("**/fees?*", feesMock);
    one("**/letters?*", lettersMocks);
    one("**/course_results?*", courseResultsMock);
    one("**/participation?*", studentAttendanceMock);
    one("**/attendance?*", studentAttendanceMock);
    one("**/credit*", studentCreditMock);
    one("**/group_flows?*", studentGroupFlowsMock);

    const dir = "dossier-etudiant";
    shoot(`/students/${student1Mock.id}/show`, `${dir}/01-details-profil`);
    shootTab("comments", `${dir}/02-commentaires`);
    shootTab("fees", `${dir}/03-liste-des-frais`);
    shootTab("user-letters", `${dir}/04-boite-aux-lettres`);
    shootTab("grades", `${dir}/05-notes`);
    shootTab("participation", `${dir}/06-participation`);
    shootTab("credit-transactions", `${dir}/07-transactions-credit`);
    shootTab("group-flows", `${dir}/08-historique-groupes`);
  });
});
