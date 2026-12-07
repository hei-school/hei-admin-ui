import {monitor1Mock} from "../fixtures/api_mocks/monitors-mock";
import {answerUnmockedApi, setupDocMocks, shoot} from "./helpers";

describe("Captures — Moniteur", () => {
  it("parcourt tous les ecrans du moniteur", () => {
    answerUnmockedApi();
    cy.mockLogin({role: "MONITOR"});
    setupDocMocks();

    const id = monitor1Mock.id;
    shoot("/", "moniteur/dashboard");
    shoot("/profile", "moniteur/profil");
    shoot(`/monitors/${id}/students`, "moniteur/etudiants");
    shoot(`/monitors/${id}/documenso-documents`, "moniteur/fiches-a-signer");
    shoot("/events", "moniteur/presences");
    shoot("/announcements", "moniteur/annonces");
  });
});
