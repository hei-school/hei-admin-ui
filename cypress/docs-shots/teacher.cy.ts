import {answerUnmockedApi, setupDocMocks, shoot} from "./helpers";

describe("Captures — Enseignant", () => {
  it("parcourt tous les ecrans de l'enseignant", () => {
    answerUnmockedApi();
    cy.mockLogin({role: "TEACHER"});
    setupDocMocks();

    shoot("/", "enseignant/dashboard");
    shoot("/profile", "enseignant/profil");
    shoot("/students", "enseignant/etudiants");
    shoot("/docs/teachers/OTHER", "enseignant/documents-personnels");
    shoot("/groups", "enseignant/groupes");
    shoot("/announcements", "enseignant/annonces");
    shoot("/course", "enseignant/cours");
    shoot("/exams", "enseignant/examens");
    shoot("/events", "enseignant/presences");
    shoot("/badges/attendance", "enseignant/badges-attendance");
    shoot("/complaints", "enseignant/reclamations");
  });
});
