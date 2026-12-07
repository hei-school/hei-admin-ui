import {EventParticipant} from "@haapi-3d601c85/typescript-client";
import {eventsMock} from "../fixtures/api_mocks/event-mocks";
import {missingParticipantsMock} from "../fixtures/api_mocks/missing-participants-mock";
import {student1Mock} from "../fixtures/api_mocks/students-mocks";
import {answerUnmockedApi, setupDocMocks, shoot, shootHere} from "./helpers";

const event = eventsMock[0];

const participants: EventParticipant[] = [
  {
    id: "ep_present",
    first_name: student1Mock.first_name,
    last_name: student1Mock.last_name,
    ref: student1Mock.ref,
    student_id: student1Mock.id,
    event_status: "PRESENT",
    group_name: "G1",
  },
];

describe("Taches — manager", () => {
  beforeEach(() => {
    answerUnmockedApi();
    cy.mockLogin({role: "MANAGER"});
    setupDocMocks();
  });

  it("creer un cours", () => {
    const dir = "creer-cours";
    shoot("/course", `${dir}/01-liste-cours`);
    cy.getByTestid("menu-list-action").click();
    shootHere(`${dir}/02-menu-actions`);
    cy.contains("Créer").click({force: true});
    shootHere(`${dir}/03-formulaire-vide`);
    cy.get("#code").type("PROG4");
    cy.get("#name").type("Programmation avancee");
    cy.get("#credits").type("6");
    cy.get("#total_hours").type("40");
    shootHere(`${dir}/04-formulaire-rempli`);
  });

  it("creer une seance de pointage", () => {
    const dir = "creer-evenement";
    shoot("/events", `${dir}/01-presences`);
    shoot("/events/new", `${dir}/02-formulaire`);
    cy.get("#title").type("Prog 4 - seance 1");
    shootHere(`${dir}/03-formulaire-rempli`);
  });

  it("marquer un etudiant absent", () => {
    const dir = "marquer-absent";
    cy.intercept({method: "GET", url: `**/events/${event.id}`}, event as never);
    cy.intercept(
      {method: "GET", url: "**/participants?*"},
      participants as never
    );

    shoot(`/events/${event.id}/participants`, `${dir}/01-participants`);
    // les statuts sont des puces, pas des boutons : il faut viser la ligne
    cy.get("tbody tr").first().contains("Absent").click({force: true});
    shootHere(`${dir}/02-marque-absent`);
  });

  it("traiter un justificatif d'absence", () => {
    const dir = "traiter-justificatif";
    cy.intercept(
      {method: "GET", url: "**/event_participants?*"},
      missingParticipantsMock as never
    );

    shoot("/event_participants", `${dir}/01-liste-absents`);
    cy.get("tbody tr").first().click({force: true});
    shootHere(`${dir}/02-detail-absence`);
    // les boutons Accepter / Refuser sont sous la ligne de flottaison
    cy.contains("button", "Accepter").scrollIntoView();
    shootHere(`${dir}/03-accepter-refuser`);
    cy.contains("button", "Refuser").click({force: true});
    shootHere(`${dir}/04-refus-motif`);
  });
});
