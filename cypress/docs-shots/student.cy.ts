import {student1Mock} from "../fixtures/api_mocks/students-mocks";
import {answerUnmockedApi, setupDocMocks, shoot} from "./helpers";

describe("Captures — Etudiant", () => {
  it("parcourt tous les ecrans de l'etudiant", () => {
    answerUnmockedApi();
    cy.mockLogin({role: "STUDENT"});
    setupDocMocks();

    const id = student1Mock.id;
    shoot("/", "etudiant/dashboard");
    shoot("/profile", "etudiant/profil");
    shoot(`/students/${id}/fees`, "etudiant/frais");
    shoot(
      `/students/${id}/credit-transactions`,
      "etudiant/transactions-credit"
    );
    shoot("/docs/students/WORK_DOCUMENT", "etudiant/validations-experiences");
    shoot("/docs/students/OTHER", "etudiant/autres-documents");
    shoot("/announcements", "etudiant/annonces");
    shoot("/events", "etudiant/presences");
    shoot("/retake-exams", "etudiant/rattrapages");
    shoot("/student-cor", "etudiant/cor");
    shoot("/student-complaints", "etudiant/reclamations");
  });
});
