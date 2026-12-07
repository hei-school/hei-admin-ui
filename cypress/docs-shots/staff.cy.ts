import {answerUnmockedApi, setupDocMocks, shoot} from "./helpers";

describe("Captures — Staff", () => {
  it("parcourt tous les ecrans du staff", () => {
    answerUnmockedApi();
    cy.mockLogin({role: "STAFF_MEMBER"});
    setupDocMocks();

    shoot("/", "staff/dashboard");
    shoot("/profile", "staff/profil");
    shoot("/docs/staff/OTHER", "staff/documents");
    shoot("/complaints", "staff/reclamations");
  });
});
