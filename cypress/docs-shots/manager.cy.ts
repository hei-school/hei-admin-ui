import {answerUnmockedApi, setupDocMocks, shoot} from "./helpers";

describe("Captures — Manager", () => {
  it("parcourt tous les ecrans du manager", () => {
    answerUnmockedApi();
    cy.mockLogin({role: "MANAGER"});
    setupDocMocks();

    shoot("/", "manager/dashboard");
    shoot("/profile", "manager/profil");
    shoot("/teachers", "manager/enseignants");
    shoot("/monitors", "manager/moniteurs");
    shoot("/students", "manager/etudiants");
    shoot("/badges/scan", "manager/badges-scan");
    shoot("/fees/create", "manager/frais-creation");
    shoot("/credit-payments", "manager/paiements-credit");
    shoot("/fees-to-archive", "manager/frais-a-archiver");
    shoot("/transactions", "manager/transactions");
    shoot("/fees", "manager/frais");
    shoot("/fees-templates", "manager/frais-predefinis");
    shoot("/documenso-documents", "manager/documenso");
    shoot("/promotions", "manager/promotions");
    shoot("/course", "manager/cours");
    shoot("/exams", "manager/examens");
    shoot("/retakeExams-sessions", "manager/rattrapages");
    shoot("/cor", "manager/cor");
    shoot("/complaints", "manager/reclamations");
    shoot("/complaint-routings", "manager/reclamations-assignements");
    shoot("/groups", "manager/groupes");
    shoot("/announcements", "manager/annonces");
    shoot("/events", "manager/presences");
    shoot("/event_participants", "manager/absents");
    shoot("/sms-campaigns", "manager/sms-campagnes");
    shoot("/sms-contact-groups", "manager/sms-groupes");
    shoot("/sms-contacts", "manager/sms-contacts");
  });
});
