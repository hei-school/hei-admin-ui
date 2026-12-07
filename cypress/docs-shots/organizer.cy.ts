import {answerUnmockedApi, setupDocMocks, shoot} from "./helpers";

describe("Captures — Organisateur", () => {
  it("parcourt tous les ecrans de l'organisateur", () => {
    answerUnmockedApi();
    cy.mockLogin({role: "ORGANIZER"});
    setupDocMocks();

    shoot("/", "organisateur/dashboard");
    shoot("/profile", "organisateur/profil");
    shoot("/events", "organisateur/presences");
  });
});
