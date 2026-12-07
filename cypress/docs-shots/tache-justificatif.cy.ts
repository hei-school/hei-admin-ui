import {EventParticipant} from "@haapi-3d601c85/typescript-client";
import {eventsMock} from "../fixtures/api_mocks/event-mocks";
import {lettersMocks} from "../fixtures/api_mocks/letters-mocks";
import {student1Mock} from "../fixtures/api_mocks/students-mocks";
import {answerUnmockedApi, setupDocMocks, shoot, shootHere} from "./helpers";

const event = eventsMock[0];

/** Une absence sans justificatif (bouton actif) et une en cours de verification. */
const participants: EventParticipant[] = [
  {
    id: "ep_absent_sans_justificatif",
    first_name: student1Mock.first_name,
    last_name: student1Mock.last_name,
    ref: student1Mock.ref,
    student_id: student1Mock.id,
    event_status: "MISSING",
    group_name: "G1",
  },
  {
    id: "ep_absent_en_verification",
    first_name: student1Mock.first_name,
    last_name: student1Mock.last_name,
    ref: student1Mock.ref,
    student_id: student1Mock.id,
    event_status: "MISSING",
    letter: [{...lettersMocks[0], status: "PENDING"}],
    group_name: "G1",
  },
];

describe("Tache — deposer un justificatif d'absence", () => {
  it("suit le parcours etape par etape", () => {
    answerUnmockedApi();
    cy.mockLogin({role: "STUDENT"});
    setupDocMocks();
    cy.intercept({method: "GET", url: `**/events/${event.id}`}, event as never);
    cy.intercept(
      {method: "GET", url: "**/participants?*"},
      participants as never
    );

    const dir = "tache-justificatif";

    // 1. la page Presences, sur le calendrier
    shoot("/events", `${dir}/01-presences-calendrier`);

    // 2. basculer sur l'onglet Listes
    cy.contains("button", "Listes").click();
    shootHere(`${dir}/02-onglet-listes`);

    // 3. ouvrir l'evenement concerne. Le tableau deborde a droite : il faut
    // l'amener sur la colonne Justificatif, sinon elle reste hors champ.
    shoot(`/events/${event.id}/participants`, `${dir}/03-participants`);

    // 4. ouvrir la fenetre de depot
    cy.getByTestid("attach-file").first().click();
    shootHere(`${dir}/04-fenetre-justificatif`);

    // 5. renseigner la description et joindre le PDF
    cy.get("#description").type("Certificat medical du 3 decembre");
    cy.get("input[type=file]").attachFile("students/certificate.pdf");
    shootHere(`${dir}/05-formulaire-rempli`);
  });
});
