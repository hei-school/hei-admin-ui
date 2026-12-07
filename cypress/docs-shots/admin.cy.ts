import {answerUnmockedApi, setupDocMocks, shoot} from "./helpers";

describe("Captures — Admin", () => {
  it("parcourt tous les ecrans de l'admin", () => {
    answerUnmockedApi();
    cy.mockLogin({role: "ADMIN"});
    setupDocMocks();

    shoot("/", "admin/dashboard");
    shoot("/profile", "admin/profil");
    shoot("/teachers", "admin/enseignants");
    shoot("/monitors", "admin/moniteurs");
    shoot("/students", "admin/etudiants");
    shoot("/badges/scan", "admin/badges-scan");
    shoot("/fees/create", "admin/frais-creation");
    shoot("/credit-payments", "admin/paiements-credit");
    shoot("/fees-to-archive", "admin/frais-a-archiver");
    shoot("/transactions", "admin/transactions");
    shoot("/fees", "admin/frais");
    shoot("/fees-templates", "admin/frais-predefinis");
    shoot("/documenso-documents", "admin/documenso");
    shoot("/promotions", "admin/promotions");
    shoot("/students-result-overviews", "admin/sortants");
    shoot("/course", "admin/cours");
    shoot("/exams", "admin/examens");
    shoot("/retakeExams-sessions", "admin/rattrapages");
    shoot("/cor", "admin/cor");
    shoot("/complaints", "admin/reclamations");
    shoot("/complaint-routings", "admin/reclamations-assignements");
    shoot("/groups", "admin/groupes");
    shoot("/announcements", "admin/annonces");
    shoot("/events", "admin/presences");
    shoot("/event_participants", "admin/absents");
    shoot("/staffmembers", "admin/staff");
    shoot("/sms-campaigns", "admin/sms-campagnes");
    shoot("/sms-contact-groups", "admin/sms-groupes");
    shoot("/sms-contacts", "admin/sms-contacts");
  });
});
