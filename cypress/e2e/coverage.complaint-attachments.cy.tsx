import {WhoamiRoleEnum} from "@haapi-3d601c85/typescript-client";
import {
  complaintAttachmentMock,
  complaintMock,
  complaintStatusHistoryMock,
} from "../fixtures/api_mocks/complaint-mock";

const [imageAttachment, csvAttachment, urllessAttachment] =
  complaintAttachmentMock;
const complaint = complaintMock[0];

const openPreview = (index: number) =>
  cy.getByTestid("preview-attachment").eq(index).click();

describe("Pièces jointes d'une réclamation", () => {
  beforeEach(() => {
    cy.mockLogin({role: WhoamiRoleEnum.ADMIN});
    cy.intercept("GET", "/complaints?page=*&page_size=*", complaintMock);
    cy.intercept("GET", `/complaints/${complaint.id}`, complaint).as(
      "getComplaint"
    );
    cy.intercept(
      "GET",
      `/complaints/${complaint.id}/history?*`,
      complaintStatusHistoryMock
    );
    cy.intercept(
      "GET",
      `/complaints/${complaint.id}/attachments`,
      complaintAttachmentMock
    ).as("getAttachments");

    cy.visit(`/complaints/${complaint.id}/show`);
    cy.wait("@getComplaint");
    cy.getByTestid("tab-attachments").click();
    cy.wait("@getAttachments");
  });

  it("liste les fichiers joints et leur auteur", () => {
    cy.contains(imageAttachment.file_name!).should("be.visible");
    cy.contains(csvAttachment.file_name!).should("be.visible");
    cy.contains(urllessAttachment.file_name!).should("be.visible");
    cy.contains(imageAttachment.uploaded_by!.first_name!).should("be.visible");
    // seuls les fichiers téléchargeables proposent un aperçu
    cy.getByTestid("preview-attachment").should("have.length", 2);
  });

  it("affiche l'aperçu d'une image et son lien de téléchargement", () => {
    openPreview(0);
    cy.get('[role="dialog"]').within(() => {
      cy.contains(imageAttachment.file_name!).should("be.visible");
      cy.get("img")
        .should("have.attr", "src", imageAttachment.file_url)
        .and("have.attr", "alt", imageAttachment.file_name);
      cy.contains("a", "Télécharger").should(
        "have.attr",
        "href",
        imageAttachment.file_url
      );
    });
  });

  it("signale les types de fichier sans aperçu", () => {
    openPreview(1);
    cy.contains("Aperçu non disponible pour ce type de fichier.").should(
      "be.visible"
    );
  });

  it("ferme l'aperçu", () => {
    openPreview(0);
    cy.get('[role="dialog"]').should("exist");
    cy.getByTestid("close-preview").click();
    cy.get('[role="dialog"]').should("not.exist");
  });

  it("ouvre la fenêtre d'ajout de fichier", () => {
    cy.getByTestid("add-attachment").click();
    cy.contains("Ajouter une pièce jointe").should("be.visible");
    cy.getByTestid("file-input").should("exist");
  });
});
