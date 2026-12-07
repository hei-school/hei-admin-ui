import {advanceStatsMocks} from "../fixtures/api_mocks/advanceStats-mocks";
import {announcementsMock} from "../fixtures/api_mocks/announcement-mocks";
import {commentMocks} from "../fixtures/api_mocks/comment-mocks";
import {complaintMock} from "../fixtures/api_mocks/complaint-mock";
import {corMock} from "../fixtures/api_mocks/cor-mock";
import {courseMocks} from "../fixtures/api_mocks/course-mocks";
import {otherDocsMocks, workDocsMocks} from "../fixtures/api_mocks/docs-mocks";
import {documensoDocumentsMock} from "../fixtures/api_mocks/documenso-mocks";
import {eventsMock} from "../fixtures/api_mocks/event-mocks";
import {examMocks} from "../fixtures/api_mocks/exam-mocks";
import {feesMock} from "../fixtures/api_mocks/fees-mocks";
import {feesTemplatesMocks} from "../fixtures/api_mocks/fees-templates-mocks";
import {groupsMock} from "../fixtures/api_mocks/groups-mocks";
import {lettersMocks, statsMocks} from "../fixtures/api_mocks/letters-mocks";
import {missingParticipantsMock} from "../fixtures/api_mocks/missing-participants-mock";
import {monitorsMock} from "../fixtures/api_mocks/monitors-mock";
import {promotionsMock} from "../fixtures/api_mocks/promotions-mocks";
import {retakeExamSessionsMock} from "../fixtures/api_mocks/retake-exams-mocks";
import {
  smsCampaignsMock,
  smsContactGroupsMock,
  smsContactsMock,
} from "../fixtures/api_mocks/sms-mocks";
import {staffMock} from "../fixtures/api_mocks/staffs-mock";
import {studentsMock} from "../fixtures/api_mocks/students-mocks";
import {teachersMock} from "../fixtures/api_mocks/teachers-mocks";

/**
 * Doit etre appele AVANT cy.mockLogin : une reponse 403 sur un appel non mocke
 * deconnecte l'application, ce qui laisse une page blanche sur la capture.
 */
export const answerUnmockedApi = () => {
  // La fenetre Electron headless fait 1280x720 : un viewport plus large est
  // rogne a la capture et les dernieres colonnes des tableaux disparaissent.
  // On cale donc la mise en page sur la largeur reellement capturee.
  cy.viewport(1280, 720);
  cy.intercept({resourceType: /xhr|fetch/}, {statusCode: 200, body: []});
};

/** Appele APRES cy.mockLogin : les interceptions enregistrees en dernier gagnent. */
export const setupDocMocks = () => {
  const list = (pattern: string, body: unknown) =>
    cy.intercept({method: "GET", url: pattern}, body as never);

  list("**/teachers?*", teachersMock);
  list("**/monitors?*", monitorsMock);
  list("**/students?*", studentsMock);
  list("**/staff_members?*", staffMock);
  list("**/groups?*", groupsMock);
  list("**/promotions?*", promotionsMock);
  list("**/courses?*", courseMocks);
  list("**/exams?*", examMocks);
  list("**/announcements?*", announcementsMock);
  list("**/events?*", eventsMock);
  list("**/fees?*", feesMock);
  list("**/fees_templates?*", feesTemplatesMocks);
  list("**/complaints?*", complaintMock);
  list("**/cor?*", corMock);
  list("**/retake_exam_sessions?*", retakeExamSessionsMock);
  list("**/sms-campaigns?*", smsCampaignsMock);
  list("**/sms-contact-groups?*", smsContactGroupsMock);
  list("**/sms-contacts?*", smsContactsMock);
  list("**/documenso-documents?*", documensoDocumentsMock);
  list("**/work_documents?*", workDocsMocks);
  list("**/files?*", otherDocsMocks);
  // la liste des absents passe par /event_participants
  list("**/event_participants?*", missingParticipantsMock);

  // le tableau de bord admin/manager : sans ces reponses il s'affiche
  // avec "Un probleme est survenu" et "undefined frais en retard"
  list("**/letters/stats*", statsMocks);
  list("**/letters?*", lettersMocks);
  list("**/comments?*", commentMocks);
  list("**/fees/advanced-stats*", advanceStatsMocks);
};

/**
 * Les donnees bouchonnees declenchent parfois une notification d'erreur qui
 * n'existe pas dans l'application reelle : elle n'a pas sa place sur une
 * capture de documentation.
 */
const hideNotifications = () => {
  cy.document().then((doc) => {
    if (doc.getElementById("docs-shots-style")) return;
    const style = doc.createElement("style");
    style.id = "docs-shots-style";
    style.innerHTML =
      ".MuiSnackbar-root, .RaNotification-error, .RaNotification-warning {display: none !important;}";
    doc.head.appendChild(style);
  });
};

/** Capture l'ecran tel quel, sans naviguer : pour les etapes d'un parcours. */
export const shootHere = (name: string) => {
  cy.wait(1200);
  hideNotifications();
  cy.screenshot(name, {capture: "viewport", overwrite: true});
};

/**
 * Capture d'un tableau plus large que la fenetre. Ses dernieres colonnes
 * (Justificatif, Actions) sont hors champ au format courant : on elargit le
 * viewport le temps de la capture, Cypress reduit ensuite l'image. Le menu
 * reste visible, contrairement a un repli du layout.
 */
export const shootWide = (name: string) => {
  cy.viewport(2400, 1100);
  cy.wait(900);
  hideNotifications();
  cy.screenshot(name, {capture: "viewport", overwrite: true});
  cy.viewport(1600, 900);
};

/** Ouvre un onglet de fiche puis capture : les onglets portent `<id>-tab`. */
export const shootTab = (tabId: string, name: string) => {
  cy.getByTestid(`${tabId}-tab`).click();
  cy.wait(2500);
  hideNotifications();
  cy.screenshot(name, {capture: "viewport", overwrite: true});
};

/** Navigue cote client puis capture, une fois la page posee. */
export const shoot = (path: string, name: string) => {
  cy.getByTestid("main-content").should("exist");
  hideNotifications();
  cy.window().then((win) => {
    win.history.pushState({}, "", path);
    win.dispatchEvent(new win.PopStateEvent("popstate", {state: {}}));
  });
  cy.wait(4500);
  cy.screenshot(name, {capture: "viewport", overwrite: true});
};
