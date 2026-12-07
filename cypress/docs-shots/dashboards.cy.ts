import {answerUnmockedApi, setupDocMocks, shoot} from "./helpers";

describe("Captures — tableaux de bord", () => {
  (["ADMIN", "MANAGER"] as const).forEach((role) => {
    it(`capture le dashboard ${role}`, () => {
      answerUnmockedApi();
      cy.mockLogin({role});
      setupDocMocks();
      shoot("/", `${role === "ADMIN" ? "admin" : "manager"}/dashboard`);
    });
  });
});
